"use server";

import { redirect } from "next/navigation";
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

/** [S7] 로그아웃 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
