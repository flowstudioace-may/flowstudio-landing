"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { emailError, passwordError } from "@/lib/join";
import { SITE_URL } from "@/lib/site";
import { isSlug } from "@/lib/studio";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { message: string };

/** [S7] 이메일 + 비밀번호로 로그인 */
export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { message: "이메일과 비밀번호를 모두 넣어 주세요." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // 이메일이 틀렸는지 비밀번호가 틀렸는지 알려주지 않아요 (남이 계정을 알아내지 못하게)
    console.error("[signIn]", error.message);
    return { message: "이메일 또는 비밀번호가 맞지 않아요." };
  }
  redirect("/studio");
}

const LATER = "지금은 확인할 수 없어요. 잠시 뒤 다시 시도해 주세요.";

export type FindState = { message: string; email?: string };

/** 아이디 찾기. 견적 주소와 디자이너 이름이 맞으면 가린 이메일만 알려줘요 (0012) */
export async function findId(_prev: FindState, form: FormData): Promise<FindState> {
  // 링크를 통째로 붙여넣어도 주소만 꺼내요
  const typed = String(form.get("slug") ?? "").trim().toLowerCase();
  const slug = typed.match(/\/s\/([a-z0-9-]+)/)?.[1] ?? typed;
  const name = String(form.get("designer_name") ?? "").trim().slice(0, 30);
  if (!isSlug(slug) || !name) return { message: "견적 주소와 디자이너 이름을 모두 적어 주세요." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("login_hint", { p_slug: slug, p_name: name });
  if (error) {
    console.error("[findId]", error.message);
    return { message: LATER };
  }
  return typeof data === "string" ? { message: "", email: data } : { message: "맞는 계정을 찾지 못했어요. 가입할 때 적은 주소와 이름인지 확인해 주세요." };
}

export type ForgotState = { message: string; sentTo?: string };

/** 비밀번호를 다시 정하는 링크를 메일로 보내요 */
export async function sendReset(_prev: ForgotState, form: FormData): Promise<ForgotState> {
  const email = String(form.get("email") ?? "").trim();
  const wrong = emailError(email);
  if (wrong) return { message: wrong };

  // 지금 쓰는 주소로 돌아와요. Supabase의 Redirect URLs에 없는 주소로는 보내지 않아요
  const origin = (await headers()).get("origin") ?? SITE_URL;
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/login/reset` });
  if (error) {
    console.error("[sendReset]", error.code ?? error.message);
    if (error.status === 429) return { message: "짧은 시간에 여러 번 요청했어요. 몇 분 뒤 다시 눌러 주세요." };
    return { message: "메일을 보내지 못했어요. 잠시 뒤 다시 시도해 주세요." };
  }
  // 가입한 이메일인지는 알려주지 않아요 (남이 계정을 알아내지 못하게)
  return { message: "", sentTo: email };
}

/** verified: 링크 확인은 끝났고 비밀번호만 다시 정하면 되는지 */
export type ResetState = { message: string; verified?: boolean; expired?: boolean };

/** 메일 링크를 확인하고 비밀번호를 바꿔요. 링크는 한 번만 쓸 수 있어서, 화면을 열 때가 아니라 저장할 때 확인해요 */
export async function resetPassword(prev: ResetState, form: FormData): Promise<ResetState> {
  const get = (k: string) => String(form.get(k) ?? "");
  const password = get("password");
  const wrong = passwordError(password) || (password === get("password_again") ? "" : "비밀번호가 서로 달라요. 똑같이 적어 주세요.");
  if (wrong) return { ...prev, message: wrong };

  const supabase = await createClient();
  if (!prev.verified) {
    const tokenHash = get("token_hash");
    const { error } = tokenHash
      ? await supabase.auth.verifyOtp({ type: "recovery", token_hash: tokenHash })
      : await supabase.auth.exchangeCodeForSession(get("code"));
    if (error) {
      console.error("[resetPassword] 링크", error.code ?? error.message);
      return { message: "", expired: true };
    }
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    console.error("[resetPassword] 저장", error.code ?? error.message);
    if (error.code === "same_password") return { verified: true, message: "지금 쓰는 비밀번호와 같아요. 다른 비밀번호로 정해 주세요." };
    if (error.code === "weak_password") return { verified: true, message: "쉽게 추측할 수 있는 비밀번호예요. 더 어렵게 정해 주세요." };
    return { verified: true, message: "비밀번호를 바꾸지 못했어요. 잠시 뒤 다시 눌러 주세요." };
  }
  // 다른 기기에 남아 있는 로그인은 끊어요
  await supabase.auth.signOut({ scope: "others" });
  redirect("/studio");
}

/** [S7] 로그아웃 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
