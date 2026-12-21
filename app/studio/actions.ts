"use server";

import { refresh, updateTag } from "next/cache";
import { isWorkDay, resolveDays } from "@/lib/pricing";
import { CAREERS, FLOW_SLUG, RATE_MAX, RATE_MIN, isColor, isLogo } from "@/lib/studio";
import { isQuoteId } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { WORK_DAYS_TAG } from "@/lib/work-days";

export type StatusState = { message: string };

/** 처리한 시각을 적거나 지워요. 내 스튜디오 것인지는 DB 규칙 I, L이 확인해요 (0005, 0007) */
async function mark(table: string, column: string, id: string, done: boolean): Promise<StatusState> {
  const failed = { message: "저장하지 못했어요. 다시 눌러 주세요." };
  if (typeof id !== "string" || !isQuoteId(id)) return failed;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) return { message: "로그인이 끝났어요. 새로고침해서 다시 로그인해 주세요." };

  const { data, error } = await supabase
    .from(table)
    .update({ [column]: done === true ? new Date().toISOString() : null })
    .eq("id", id)
    .select("id");
  // 규칙에 막히면 오류 없이 바뀐 줄이 0개로 와요
  if (error || data.length === 0) {
    console.error("[studio]", table, error?.message ?? "바뀐 줄이 없음");
    return failed;
  }
  refresh();
  return { message: "" };
}

export type DaysState = { ok: boolean; message: string };

/** 작업별 공수일 저장. 내 스튜디오 것인지는 DB 규칙 N이 확인해요 (0008) */
export async function saveWorkDays(values: Record<string, string>): Promise<DaysState> {
  const fail = (message: string) => ({ ok: false, message });
  if (!values || typeof values !== "object" || !Object.values(values).every(isWorkDay)) return fail("숫자를 확인해 주세요. 0보다 크고 100 이하, 소수는 한 자리까지예요.");

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) return fail("로그인이 끝났어요. 새로고침해서 다시 로그인해 주세요.");
  const { data: studio } = await supabase.from("studios").select("slug").maybeSingle();
  if (!studio) return fail("이 계정에 연결된 스튜디오가 없어요.");

  const { error } = await supabase
    .from("work_days")
    .upsert({ studio_slug: studio.slug, days: resolveDays(values), updated_at: new Date().toISOString() });
  if (error) {
    console.error("[saveWorkDays]", error.message);
    return fail("저장하지 못했어요. 다시 눌러 주세요.");
  }
  updateTag(WORK_DAYS_TAG);
  return { ok: true, message: "저장했어요. 새 견적부터 적용돼요." };
}

/** 견적을 확인 완료로 바꾸거나 되돌려요 */
export async function setReviewed(id: string, done: boolean) {
  return mark("quotes", "reviewed_at", id, done);
}

/** 강의 신청을 연락 완료로 바꾸거나 되돌려요 */
export async function setContacted(id: string, done: boolean) {
  return mark("class_applications", "contacted_at", id, done);
}

/** Beta 디자이너의 브랜딩, 단가, 조건 저장. 내 스튜디오인지와 값의 범위는 DB가 한 번 더 확인해요 (0009) */
export async function saveSettings(_prev: DaysState, form: FormData): Promise<DaysState> {
  const fail = (message: string) => ({ ok: false, message });
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const int = (k: string) => (/^\d{1,3}$/.test(get(k)) ? Number(get(k)) : NaN);
  const won = (k: string) => Number(get(k).replace(/[,\s원]/g, ""));
  const inRange = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;

  const row = {
    name: get("name"),
    designer_name: get("designer_name"),
    contact_email: get("contact_email"),
    rate_small: won("rate_small"),
    rate_large: won("rate_large"),
    booked_until: get("booked_until") || null,
    revisions: int("revisions"),
    after_days: int("after_days"),
    upfront: int("upfront"),
    source_files: form.has("source_files"),
    greeting: get("greeting") || null,
    brand_color: get("brand_color").toLowerCase() || null,
    logo: get("logo") || null,
    career: get("career"),
    share_stats: form.has("share_stats"),
  };
  if (!row.name || row.name.length > 60) return fail("스튜디오 이름을 60자 안으로 적어 주세요.");
  if (!row.designer_name || row.designer_name.length > 30) return fail("디자이너 이름을 30자 안으로 적어 주세요.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.contact_email) || row.contact_email.length > 200) return fail("문의 이메일을 확인해 주세요.");
  if (!inRange(row.rate_small, RATE_MIN, RATE_MAX) || !inRange(row.rate_large, RATE_MIN, RATE_MAX)) return fail("하루 단가를 1만 원에서 1,000만 원 사이로 적어 주세요.");
  if (row.booked_until && (!/^\d{4}-\d{2}-\d{2}$/.test(row.booked_until) || Number.isNaN(Date.parse(row.booked_until)))) return fail("예약이 찬 날을 확인해 주세요.");
  if (!inRange(row.revisions, 0, 20) || !inRange(row.after_days, 0, 90) || !inRange(row.upfront, 0, 100)) return fail("견적 조건의 숫자를 확인해 주세요.");
  if (row.greeting && row.greeting.length > 200) return fail("첫인사는 200자까지 쓸 수 있어요.");
  if (row.brand_color && !isColor(row.brand_color)) return fail("대표 색을 #2f6bff처럼 적어 주세요.");
  if (row.logo && !isLogo(row.logo)) return fail("로고를 다시 골라 주세요.");
  if (!CAREERS.some((c) => c.value === row.career)) return fail("경력을 골라 주세요.");

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) return fail("로그인이 끝났어요. 새로고침해서 다시 로그인해 주세요.");
  const { data, error } = await supabase.from("studios").update(row).eq("owner_id", auth.claims.sub).neq("slug", FLOW_SLUG).select("slug");
  if (error || data.length === 0) {
    console.error("[saveSettings]", error?.message ?? "바뀐 줄이 없음");
    return fail("저장하지 못했어요. 다시 눌러 주세요.");
  }
  return { ok: true, message: "저장했어요. 새 견적부터 적용돼요." };
}

/** 헷갈리는 글자(I, O, 0, 1)를 뺀 초대 코드 12자리 */
function newCode() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32개라서 고르게 뽑혀요
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => letters[b % 32]).join("");
}

/** 초대 코드 만들기. 운영자인지는 DB가 확인해요 (0009) */
export async function createInvite(_prev: StatusState, form: FormData): Promise<StatusState> {
  const supabase = await createClient();
  const { error } = await supabase.from("invites").insert({ code: newCode(), memo: String(form.get("memo") ?? "").trim().slice(0, 60) });
  if (error) {
    console.error("[createInvite]", error.message);
    return { message: "초대 코드를 만들지 못했어요. 다시 눌러 주세요." };
  }
  refresh();
  return { message: "" };
}

/** 아직 안 쓴 초대 코드 지우기 */
export async function deleteInvite(code: string): Promise<StatusState> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("invites").delete().eq("code", String(code)).select("code");
  if (error || data.length === 0) {
    console.error("[deleteInvite]", error?.message ?? "지운 줄이 없음");
    return { message: "지우지 못했어요. 이미 쓴 코드일 수 있어요." };
  }
  refresh();
  return { message: "" };
}
