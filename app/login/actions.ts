"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { message: string };

/** [S7] 이메일 + 비밀번호로 로그인. 예전에 만든 계정만 써요 */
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

/** Google로 로그인하거나 가입해요. 처음 온 사람은 돌아온 뒤에 스튜디오 정보를 적어요 (docs/decisions.md D46) */
export async function signInWithGoogle() {
  // 지금 쓰는 주소로 돌아와요. Supabase의 Redirect URLs에 없는 주소로는 보내지 않아요
  const origin = (await headers()).get("origin") ?? SITE_URL;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback`, queryParams: { prompt: "select_account" } },
  });
  if (error) console.error("[signInWithGoogle]", error.message);
  redirect(data.url ?? "/login?error=google");
}

/** [S7] 로그아웃 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
