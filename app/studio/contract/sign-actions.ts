"use server";

import type { Contract } from "@/lib/contract";
import { sendMail } from "@/lib/mail";
import { requestMail } from "@/lib/sign-mail";
import { clientIp, overLimit } from "@/lib/rate-limit";
import { contentHash, isSignImage, signLink } from "@/lib/sign";
import { createAdminClient } from "@/lib/supabase/admin";
import { isQuoteId } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";

export type SignRequestRow = { id: string; created_at: string; expires_at: string; voided_at: string | null; signed_at: string | null; client_email: string };

/** 전자서명을 쓸 수 있게 설정했는지와, 이 견적으로 만든 서명 링크 */
export async function listSignRequests(quoteId: string): Promise<{ ready: boolean; rows: SignRequestRow[]; to?: string }> {
  if (!createAdminClient() || typeof quoteId !== "string" || !isQuoteId(quoteId)) return { ready: false, rows: [] };
  const supabase = await createClient();
  // 보내기 전에 받는 주소를 보여줘요. RLS: 내 스튜디오의 견적과 계약만 와요
  const quote = await supabase.from("quotes").select("client_email").eq("id", quoteId).maybeSingle();
  const { data, error } = await supabase
    .from("contracts")
    .select("id, created_at, expires_at, voided_at, signed_at, client_email")
    .eq("quote_id", quoteId)
    .order("created_at", { ascending: false });
  if (error) console.error("[sign] 목록", error.message);
  return { ready: !error, rows: (data ?? []) as SignRequestRow[], to: quote.data?.client_email };
}

/** 지금 화면의 계약서를 그대로 저장하고 고객에게 서명 링크를 보내요 */
export async function createSignRequest(quoteId: string, content: Contract, sign: string): Promise<{ ok: true; link: string; mailed: boolean } | { ok: false; message: string }> {
  const fail = (message: string) => ({ ok: false as const, message });
  if (!createAdminClient()) return fail("전자서명은 아직 준비 중이에요.");
  if (typeof quoteId !== "string" || !isQuoteId(quoteId)) return fail("견적을 찾을 수 없어요.");
  if (!isSignImage(sign)) return fail("서명을 해 주세요.");
  const whole = content && [content.mine, content.theirs, content.summary, content.articles, content.payments].every(Array.isArray) && content.sign;
  if (!whole || JSON.stringify(content).length > 150_000) return fail("계약서 내용을 확인해 주세요.");
  if (overLimit(`signreq|${await clientIp()}`, 20)) return fail("짧은 시간에 여러 번 만들었어요. 한 시간 뒤 다시 눌러 주세요.");

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) return fail("로그인이 끝났어요. 새로고침해서 다시 로그인해 주세요.");
  const { data: studio } = await supabase.from("studios").select("slug, name, contact_email").maybeSingle();
  if (!studio) return fail("이 계정에 연결된 스튜디오가 없어요.");

  const { data, error } = await supabase
    .from("contracts")
    .insert({ quote_id: quoteId, studio_slug: studio.slug, content, content_hash: contentHash(content), studio_sign: sign })
    .select("id, client_email")
    .single();
  if (error) {
    console.error("[sign] 만들기", error.message);
    return fail("서명 링크를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.");
  }
  const link = await signLink(data.id);
  const mailed = await sendMail(data.client_email, `[${studio.name}] 디자인 용역 계약서 서명을 요청드립니다`, requestMail(content, studio, link));
  return { ok: true, link, mailed };
}

/** 아직 서명하지 않은 링크를 닫아요 */
export async function voidSignRequest(id: string): Promise<boolean> {
  if (typeof id !== "string" || !isQuoteId(id)) return false;
  const supabase = await createClient();
  const { data, error } = await supabase.from("contracts").update({ voided_at: new Date().toISOString() }).eq("id", id).is("signed_at", null).select("id");
  if (error) console.error("[sign] 취소", error.message);
  return Boolean(data?.length);
}
