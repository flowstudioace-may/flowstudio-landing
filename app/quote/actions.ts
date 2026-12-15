"use server";

import { calculateQuote, type Answers } from "@/lib/pricing";
import { createPublicClient } from "@/lib/supabase/public";

export type SaveResult = { ok: true; id: string } | { ok: false; message: string };

/**
 * [S6] 견적 저장
 * 고객 답변만 받아서, 금액은 서버에서 다시 계산해요 (화면에서 보낸 금액은 믿지 않아요).
 */
export async function saveQuote(answers: Answers): Promise<SaveResult> {
  const name = String(answers.client_name ?? "").trim();
  const email = String(answers.email ?? "").trim();
  if (!name || !email) return { ok: false, message: "이름과 이메일이 필요해요." };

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
  return { ok: true, id };
}
