"use server";

import { headers } from "next/headers";
import { sendMail } from "@/lib/mail";
import { codeMail, signedMail } from "@/lib/sign-mail";
import { clientIp, overLimit } from "@/lib/rate-limit";
import { codeHash, isSignImage, newCode, signLink } from "@/lib/sign";
import { createAdminClient } from "@/lib/supabase/admin";
import { isQuoteId } from "@/lib/supabase/public";

const CLOSED = "서명할 수 없는 링크예요. 보낸 분에게 새 링크를 요청해 주세요.";
const FAILED = "처리하지 못했어요. 잠시 뒤 다시 눌러 주세요.";

/** 계약서에 적힌 고객 이메일로만 인증번호를 보내요 */
export async function sendCode(id: string): Promise<{ ok: boolean; message: string }> {
  const done = (ok: boolean, message: string) => ({ ok, message });
  const db = createAdminClient();
  if (!db || typeof id !== "string" || !isQuoteId(id)) return done(false, CLOSED);
  if (overLimit(`code|${await clientIp()}`, 10)) return done(false, "짧은 시간에 여러 번 요청했어요. 한 시간 뒤 다시 눌러 주세요.");

  const { data } = await db.from("contracts").select("client_email").eq("id", id).maybeSingle();
  if (!data) return done(false, CLOSED);
  const code = newCode();
  const { data: result, error } = await db.rpc("contract_new_code", { p_id: id, p_hash: codeHash(id, code) });
  if (error) {
    console.error("[sign] 인증번호", error.message);
    return done(false, FAILED);
  }
  if (result === "wait") return done(false, "방금 보냈어요. 1분 뒤에 다시 눌러 주세요.");
  if (result === "limit") return done(false, "인증번호를 더 보낼 수 없어요. 보낸 분에게 새 링크를 요청해 주세요.");
  if (result !== "ok") return done(false, CLOSED);
  const sent = await sendMail(data.client_email, "[FLOW STUDIO] 계약서 서명 인증번호를 안내드립니다", codeMail(code));
  return sent ? done(true, "인증번호를 보냈어요. 1~2분 안에 보이지 않으면 스팸함을 확인해 주세요.") : done(false, "메일을 보내지 못했어요. 보낸 분에게 알려 주세요.");
}

export async function signContract(id: string, input: { code: string; name: string; sign: string; agree: boolean }): Promise<{ ok: boolean; message: string }> {
  const done = (ok: boolean, message: string) => ({ ok, message });
  const db = createAdminClient();
  if (!db || typeof id !== "string" || !isQuoteId(id)) return done(false, CLOSED);
  const code = String(input?.code ?? "").trim();
  const name = String(input?.name ?? "").trim();
  if (!/^\d{6}$/.test(code)) return done(false, "메일로 받은 숫자 6자리를 적어 주세요.");
  if (!name || name.length > 50) return done(false, "서명하는 분의 이름을 적어 주세요.");
  if (!isSignImage(input.sign)) return done(false, "서명을 해 주세요.");
  if (input.agree !== true) return done(false, "동의에 표시해 주세요.");
  const ip = await clientIp();
  if (overLimit(`sign|${ip}`, 30)) return done(false, "짧은 시간에 여러 번 시도했어요. 한 시간 뒤 다시 눌러 주세요.");

  const { data: result, error } = await db.rpc("contract_sign", {
    p_id: id, p_hash: codeHash(id, code), p_name: name, p_sign: input.sign, p_ip: ip, p_agent: (await headers()).get("user-agent") ?? "",
  });
  if (error) {
    console.error("[sign] 서명", error.message);
    return done(false, FAILED);
  }
  if (result === "wrong") return done(false, "인증번호가 맞지 않아요.");
  if (result === "expired") return done(false, "인증번호를 쓸 수 없어요. 새 번호를 받아 주세요.");
  if (result !== "ok") return done(false, CLOSED);

  // 양쪽에 서명된 계약서 주소를 보내요. 못 보내도 서명은 끝났어요
  const { data } = await db.from("contracts").select("client_email, studios(name, contact_email)").eq("id", id).maybeSingle();
  if (data) {
    const studio = data.studios as unknown as { name: string; contact_email: string | null } | null;
    const text = signedMail(studio?.name ?? "FLOW STUDIO", await signLink(id));
    await Promise.all([data.client_email, studio?.contact_email].filter(Boolean).map((to) => sendMail(to as string, `[${studio?.name ?? "FLOW STUDIO"}] 계약서 서명이 완료되었습니다`, text)));
  }
  return done(true, "서명이 끝났어요.");
}
