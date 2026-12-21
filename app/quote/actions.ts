"use server";

import { headers } from "next/headers";
import { reviewFit } from "@/lib/ai-review";
import { PRICING_VERSION, calculateQuote, type Answers } from "@/lib/pricing";
import { readReply, readRfp, type RfpResult } from "@/lib/rfp";
import { createPublicClient } from "@/lib/supabase/public";

export type SaveResult = { ok: true; id: string; aiFlagged: boolean } | { ok: false; message: string };

/** 견적함에 남기는 의뢰서 길이. DB 한 칸의 크기 제한(20,000바이트)에 맞췄어요 */
const STORED_NOTE_MAX = 4000;

const clientIp = async () => (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

/** 붙여넣은 의뢰서(RFP)를 읽고 답을 채워요. 못 읽으면 null → 챗봇이 질문으로 답을 받아요 */
export async function fillFromRfp(note: string): Promise<RfpResult | null> {
  if (typeof note !== "string") return null;
  return readRfp(note, await clientIp());
}

/** 말로 물어본 질문에 고객이 글로 답하면, 질문별 답을 찾아요 */
export async function fillFromReply(reply: string, asked: string[]): Promise<Answers | null> {
  if (typeof reply !== "string" || !Array.isArray(asked)) return null;
  return readReply(reply, asked.map(String).slice(0, 40), await clientIp());
}

/**
 * [S6] 견적 저장
 * 고객 답변만 받아서, 금액은 서버에서 다시 계산해요 (화면에서 보낸 금액은 믿지 않아요).
 */
export async function saveQuote(input: Answers): Promise<SaveResult> {
  // 버전과 AI 검토 결과는 서버가 정해요 (화면에서 보낸 값은 버려요)
  const answers: Answers = { ...input, pricing_version: PRICING_VERSION };
  delete answers.ai_review;

  const name = String(answers.client_name ?? "").trim();
  const email = String(answers.email ?? "").trim();
  if (!name || !email) return { ok: false, message: "이름과 이메일이 필요해요." };

  // 의뢰 글이 있을 때만 AI가 고른 항목과 맞는지 확인해요. 실패해도 견적은 그대로 저장돼요
  const aiReview = await reviewFit(answers, await clientIp());
  if (aiReview.length > 0) answers.ai_review = aiReview;

  // 검토가 끝나면 긴 의뢰서는 앞부분만 저장해요 (PDF에서 딸려 오는 빈 문자는 DB가 받지 못해서 지워요)
  const note = String(answers.request_note ?? "").replaceAll("\0", "");
  answers.request_note =
    note.length > STORED_NOTE_MAX ? `${note.slice(0, STORED_NOTE_MAX)}\n(길어서 뒷부분은 저장하지 않았어요)` : note;

  const quote = calculateQuote(answers);
  // 번호는 서버에서 만들어요. 그래야 저장한 뒤 따로 읽어 오지 않아도 링크를 알 수 있어요.
  const id = crypto.randomUUID();

  const supabase = createPublicClient();
  const { error } = await supabase.from("quotes").insert({
    id,
    studio_slug: "flowstudio",
    client_name: name,
    client_email: email,
    answers,
    total: quote.total,
    needs_review: quote.reviewReasons.length > 0,
  });

  if (error) {
    console.error("[saveQuote]", error.message);
    return { ok: false, message: "견적서를 저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
  }
  // 확인할 점의 내용은 견적함에서만 보여줘서, 화면에는 있는지만 알려요
  return { ok: true, id, aiFlagged: aiReview.length > 0 };
}
