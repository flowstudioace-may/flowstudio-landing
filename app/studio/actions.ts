"use server";

import { refresh } from "next/cache";
import { isQuoteId } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";

export type ReviewState = { message: string };

/**
 * 견적을 확인 완료로 바꾸거나 되돌려요.
 * 내 스튜디오 견적인지는 DB 규칙 I가 확인해요 (0005_quote_reviewed.sql).
 */
export async function setReviewed(quoteId: string, done: boolean): Promise<ReviewState> {
  const failed = { message: "저장하지 못했어요. 다시 눌러 주세요." };
  if (typeof quoteId !== "string" || !isQuoteId(quoteId)) return failed;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) return { message: "로그인이 끝났어요. 새로고침해서 다시 로그인해 주세요." };

  const { data, error } = await supabase
    .from("quotes")
    .update({ reviewed_at: done === true ? new Date().toISOString() : null })
    .eq("id", quoteId)
    .select("id");
  // 규칙에 막히면 오류 없이 바뀐 줄이 0개로 와요
  if (error || data.length === 0) {
    console.error("[setReviewed]", error?.message ?? "바뀐 견적이 없음");
    return failed;
  }
  refresh();
  return { message: "" };
}
