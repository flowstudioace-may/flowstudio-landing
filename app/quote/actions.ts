"use server";

import { reviewFit } from "@/lib/ai-review";
import { PHOTO_BUCKET, PHOTO_BYTES, PHOTO_MAX, photoPath } from "@/lib/photos";
import { emailError } from "@/lib/join";
import { PHONE_ERROR, formatPhone, isPhone } from "@/lib/phone";
import { isQuoteExpired } from "@/lib/deposit";
import { PRICING_VERSION, calculateQuote, withScope, withWorkDays, type Answers, type WorkDays } from "@/lib/pricing";
import { RFP_MAX, isEarlyStart, withApp } from "@/lib/questions";
import { readReply, readRfp, type RfpResult } from "@/lib/rfp";
import { clientIp, overLimit } from "@/lib/rate-limit";
import { isStartDate } from "@/lib/schedule";
import { FLOW_SLUG, withTerms, type Studio, type Terms } from "@/lib/studio";
import { loadStudio } from "@/lib/studio-load";
import { createPublicClient, isQuoteId } from "@/lib/supabase/public";
import { cleanUtm } from "@/lib/utm";
import { loadWorkDays } from "@/lib/work-days";

/**
 * isApp: 저장할 때 AI가 앱 의뢰로 확인했는지. 금액 대신 안내를 보여줘요
 * days, terms: 이 견적을 계산한 공수일과 조건
 */
export type SaveResult =
  | { ok: true; id: string; aiFlagged: boolean; isApp: boolean; days: WorkDays; terms: Terms | null }
  | { ok: false; message: string; isApp?: boolean };

/** 한 IP가 1시간에 할 수 있는 횟수. 견적은 스튜디오마다 따로 세요 */
const SAVE_LIMIT = 3;
const RESCOPE_LIMIT = 10;
const UPLOAD_LIMIT = 20;
const BUSY = "짧은 시간에 여러 번 저장했어요. 한 시간 뒤 다시 시도해 주세요.";

/** 없거나 못 읽으면 null */
const findStudio = (slug: unknown): Promise<Studio | null> =>
  loadStudio(slug).catch((e: Error) => {
    console.error("[studio]", e.message);
    return null;
  });

const fullMessage = (s: Studio) => `지금은 새 견적을 받을 수 없어요.${s.email ? ` ${s.email}로 문의해 주세요.` : ""}`;

/** Beta 디자이너의 견적을 시작한 횟수만 세요. 누가 시작했는지는 남기지 않아요 (0009) */
export async function countStart(slug: string) {
  if (slug === FLOW_SLUG || !(await findStudio(slug))) return;
  const { error } = await createPublicClient().from("quote_starts").insert({ studio_slug: slug });
  if (error) console.error("[countStart]", error.message);
}

/** 붙여넣은 의뢰서(RFP)를 읽고 답을 채워요. 못 읽으면 null → 챗봇이 질문으로 답을 받아요 */
export async function fillFromRfp(note: string, slug: string): Promise<RfpResult | null> {
  if (typeof note !== "string") return null;
  const studio = await findStudio(slug);
  if (studio?.quotesLeft === 0) return null; // 견적을 받을 수 없으면 AI도 쓰지 않아요
  return studio && readRfp(note, await clientIp(), studio.terms?.bookedUntil);
}

/** 말로 물어본 질문에 고객이 글로 답하면, 질문별 답을 찾아요 */
export async function fillFromReply(reply: string, asked: string[], slug: string): Promise<Answers | null> {
  if (typeof reply !== "string" || !Array.isArray(asked)) return null;
  const studio = await findStudio(slug);
  if (studio?.quotesLeft === 0) return null;
  return studio && readReply(reply, asked.map(String).slice(0, 40), await clientIp(), studio.terms?.bookedUntil);
}

/**
 * [S6] 견적 저장
 * 고객 답변만 받아서, 금액은 서버에서 다시 계산해요 (화면에서 보낸 금액은 믿지 않아요).
 * utm: 어느 홍보 링크로 왔는지 (lib/utm.ts)
 */
export async function saveQuote(input: Answers, slug: string, utm = ""): Promise<SaveResult> {
  const studio = await findStudio(slug);
  if (!studio) return { ok: false, message: "견적서를 저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
  if (studio.quotesLeft === 0) return { ok: false, message: fullMessage(studio) };
  // 버전, 단가와 조건, AI 검토 결과는 서버가 정해요 (화면에서 보낸 값은 버려요)
  const answers: Answers = withTerms({ ...input, pricing_version: PRICING_VERSION }, studio.terms);
  delete answers.ai_review;
  delete answers.start_early;
  delete answers.work_days;
  delete answers.scope;
  delete answers.scope_from;
  delete answers.utm;
  if (answers.start_date && !isStartDate(String(answers.start_date))) {
    return { ok: false, message: "시작 희망일을 다시 골라 주세요." };
  }
  const early = isEarlyStart(answers);
  answers.start_early = early ? "yes" : "no";

  const name = String(answers.client_name ?? "").trim();
  const email = String(answers.email ?? "").trim();
  if (!name) return { ok: false, message: "이름이 필요해요." };
  const wrongEmail = emailError(email);
  if (wrongEmail) return { ok: false, message: wrongEmail };
  const phone = String(answers.phone ?? "").trim().slice(0, 30);
  // 디자이너의 링크로 온 고객은 전화번호를 적지 않아도 돼요
  if (phone ? !isPhone(phone) : !studio.terms) return { ok: false, message: PHONE_ERROR };
  if (phone) answers.phone = formatPhone(phone);
  else delete answers.phone;

  // 공수일은 서버가 읽은 값으로 계산하고 견적에 함께 남겨요
  const days = await loadWorkDays(studio.slug).catch((e: Error) => console.error("[saveQuote] 공수일", e.message));
  if (!days) return { ok: false, message: "견적서를 저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." };

  // 잘못 적어 다시 누른 것은 세지 않게, 확인을 마친 뒤에 세요
  if (overLimit(`quote|${studio.slug}|${await clientIp()}`, SAVE_LIMIT)) return { ok: false, message: BUSY };

  // 의뢰 글이 있을 때만 AI가 고른 항목과 맞는지 확인해요. 실패해도 견적은 그대로 저장돼요
  const { issues: aiReview, isApp } = await reviewFit(answers, await clientIp());
  // 다른 작업을 골랐어도 의뢰 글이 앱이면 앱으로 저장해요. 고객이 고른 앱은 AI가 빼지 않아요
  if (isApp) answers.service_types = withApp(answers).service_types;
  if (aiReview.length > 0) answers.ai_review = aiReview;

  // 의뢰서는 그대로 저장해요 (0006_full_rfp.sql). 길이는 입력칸에서 RFP_MAX까지로 막아요.
  // PDF에서 딸려 오는 빈 문자만 DB가 받지 못해서 지워요
  answers.request_note = String(answers.request_note ?? "").replaceAll("\0", "").slice(0, RFP_MAX);

  answers.work_days = withWorkDays({}, days).work_days;
  const from = cleanUtm(utm);
  if (from) answers.utm = from;
  const quote = calculateQuote(answers);
  // 번호는 서버에서 만들어요. 그래야 저장한 뒤 따로 읽어 오지 않아도 링크를 알 수 있어요.
  const id = crypto.randomUUID();

  const supabase = createPublicClient();
  const { error } = await supabase.from("quotes").insert({
    id,
    studio_slug: studio.slug,
    client_name: name,
    client_email: email,
    answers,
    total: quote.total,
    needs_review: quote.reviewReasons.length > 0,
  });

  if (error) {
    console.error("[saveQuote]", error.message);
    // 그새 다른 고객이 마지막 견적을 받았을 때 (0009)
    if (error.message.includes("beta quote limit")) return { ok: false, message: fullMessage(studio), isApp };
    return { ok: false, message: "견적서를 저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.", isApp };
  }
  // 확인할 점의 내용은 견적함에서만 보여줘서, 화면에는 있는지만 알려요
  return { ok: true, id, aiFlagged: aiReview.length > 0, isApp, days, terms: studio.terms };
}

/**
 * 저장된 견적에서 항목을 빼거나 수량을 줄여 새 견적으로 저장해요 (decisions.md D33).
 * 답과 공수일은 DB에 있는 처음 견적의 것을 그대로 써서, 하루 단가와 공수일은 바뀌지 않아요. 처음 견적도 남아 있어요.
 */
export async function rescopeQuote(
  quoteId: string,
  picked: Record<string, number>,
): Promise<{ ok: true; id: string } | { ok: false; message: string }> {
  const fail = (message: string) => ({ ok: false as const, message });
  if (typeof quoteId !== "string" || !isQuoteId(quoteId)) return fail("견적을 찾을 수 없어요.");
  if (!picked || typeof picked !== "object") return fail("고른 항목을 다시 확인해 주세요.");

  const { data, error } = await createPublicClient(quoteId).from("quotes").select("answers, created_at, studio_slug").eq("id", quoteId).maybeSingle();
  if (error) console.error("[rescopeQuote] 읽기", error.message);
  if (!data) return fail("견적을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.");
  if (isQuoteExpired(data.created_at)) return fail("유효기간이 지난 견적이에요. 새 견적을 받아 주세요.");

  const original = data.answers as Answers;
  // 견적에 있는 항목만, 줄이는 쪽으로만 받아요
  const smaller = Object.fromEntries(
    calculateQuote(original).lines.flatMap((l) => {
      const n = picked[l.id];
      return Number.isInteger(n) && n >= 0 && n < l.qty ? [[l.id, n]] : [];
    }),
  );
  if (Object.keys(smaller).length === 0) return fail("줄인 항목이 없어요.");
  const answers: Answers = { ...withScope(original, smaller), scope_from: quoteId };
  const quote = calculateQuote(answers);
  if (quote.noPrice) return fail("금액이 있는 항목을 하나는 남겨 주세요.");

  if (overLimit(`rescope|${await clientIp()}`, RESCOPE_LIMIT)) return fail(BUSY);

  const id = crypto.randomUUID();
  const { error: saveError } = await createPublicClient().from("quotes").insert({
    id,
    studio_slug: data.studio_slug,
    client_name: String(answers.client_name ?? ""),
    client_email: String(answers.email ?? ""),
    answers,
    total: quote.total,
    needs_review: true,
  });
  if (saveError) {
    console.error("[rescopeQuote] 저장", saveError.message);
    return fail("새 견적을 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.");
  }
  return { ok: true, id };
}

/**
 * 레퍼런스 사진 1장 저장. 브라우저에서 줄인 JPG만 받아요.
 * 표에 자리를 먼저 적고 그 자리에 파일을 올려요. 규칙은 DB가 한 번 더 확인해요 (0003_quote_photos.sql).
 * 중간에 끊기면 같은 사진으로 다시 불러도 돼요.
 */
export async function uploadPhoto(quoteId: string, position: number, form: FormData): Promise<boolean> {
  const file = form.get("photo");
  if (typeof quoteId !== "string" || !isQuoteId(quoteId)) return false;
  if (!Number.isInteger(position) || position < 1 || position > PHOTO_MAX) return false;
  if (!(file instanceof Blob) || file.size === 0 || file.size > PHOTO_BYTES) return false;
  const bytes = new Uint8Array(await file.arrayBuffer());
  // 이름만 바꾼 다른 파일을 막아요. JPG는 늘 이 세 바이트로 시작해요
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return false;
  if (overLimit(`upload|${await clientIp()}`, UPLOAD_LIMIT)) return false;

  const supabase = createPublicClient(quoteId);
  const { error: rowError } = await supabase.from("quote_photos").insert({ quote_id: quoteId, position });
  // 23505: 다시 시도라서 자리가 이미 적혀 있음
  if (rowError && rowError.code !== "23505") {
    console.error("[uploadPhoto] 표", rowError.message);
    return false;
  }
  const { error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(photoPath(quoteId, position, "jpg"), bytes, { contentType: "image/jpeg" });
  if (error && !/already exists/i.test(error.message)) {
    console.error("[uploadPhoto] 파일", error.message);
    return false;
  }
  return true;
}

/**
 * PDF 1개를 올릴 자리 만들기. PDF는 커서 우리 서버를 거치지 않고, 브라우저가 보관함에 바로 올려요.
 * 여기서는 표에 자리를 적고 그 자리에만 쓸 수 있는 1회용 허가(token)를 줘요.
 * 크기와 형식은 보관함이 확인해요 (0004_quote_pdf.sql).
 */
export async function startPdfUpload(
  quoteId: string,
  position: number,
): Promise<{ ok: false } | { ok: true; path: string; token: string | null }> {
  if (typeof quoteId !== "string" || !isQuoteId(quoteId)) return { ok: false };
  if (!Number.isInteger(position) || position < 1 || position > PHOTO_MAX) return { ok: false };
  if (overLimit(`upload|${await clientIp()}`, UPLOAD_LIMIT)) return { ok: false };

  const supabase = createPublicClient(quoteId);
  const { error: rowError } = await supabase.from("quote_photos").insert({ quote_id: quoteId, position, kind: "pdf" });
  // 23505: 다시 시도라서 자리가 이미 적혀 있음
  if (rowError && rowError.code !== "23505") {
    console.error("[startPdfUpload] 표", rowError.message);
    return { ok: false };
  }
  const path = photoPath(quoteId, position, "pdf");
  const { data, error } = await supabase.storage.from(PHOTO_BUCKET).createSignedUploadUrl(path);
  if (error) {
    // 파일이 이미 올라가 있으면 더 할 일이 없어요
    if (/already exists/i.test(error.message)) return { ok: true, path, token: null };
    console.error("[startPdfUpload] 허가", error.message);
    return { ok: false };
  }
  return { ok: true, path, token: data.token };
}
