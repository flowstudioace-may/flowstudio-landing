"use server";

import { JOIN_KEYS, SLUG_TAKEN, checkJoin, type JoinErrors, type JoinValues } from "@/lib/join";
import { isSlug, manToWon } from "@/lib/studio";
import { createClient } from "@/lib/supabase/server";

/** to가 있으면 가입한 거예요. errors는 틀린 칸, message는 어느 칸 때문도 아닌 문제 */
export type JoinResult = { to?: string; errors?: JoinErrors; message?: string };

/** 견적 주소를 이미 누가 쓰는지. 확인하지 못하면 null */
export async function checkSlug(slug: string): Promise<boolean | null> {
  if (!isSlug(slug)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("slug_taken", { p_slug: slug });
  if (error) console.error("[join] 주소 확인", error.message);
  return error ? null : Boolean(data);
}

/** 가입. 계정과 스튜디오는 DB가 한 번에 만들어요. 하나라도 틀리면 계정도 생기지 않아요 (0010) */
export async function join(sent: JoinValues): Promise<JoinResult> {
  const v = Object.fromEntries(
    JOIN_KEYS.map((k) => {
      const value = String(sent?.[k] ?? "");
      return [k, k.startsWith("password") ? value : value.trim()];
    }),
  ) as JoinValues;
  const errors = checkJoin(v);
  if (Object.keys(errors).length) return { errors };

  const taken = await checkSlug(v.slug);
  if (taken === null) return { message: "지금은 가입할 수 없어요. 잠시 뒤 다시 시도해 주세요." };
  if (taken) return { errors: { slug: SLUG_TAKEN } };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: v.email,
    password: v.password,
    options: {
      data: {
        slug: v.slug,
        studio_name: v.studio_name,
        designer_name: v.designer_name,
        rate_small: manToWon(v.rate_small),
        rate_large: manToWon(v.rate_large || v.rate_small),
        career: v.career,
      },
    },
  });
  if (error) {
    console.error("[join] 가입", error.code ?? error.message);
    if (error.code === "user_already_exists") return { errors: { email: "이미 가입한 이메일이에요. 로그인하거나 다른 이메일을 적어 주세요." } };
    if (error.code === "email_address_invalid") return { errors: { email: "쓸 수 없는 이메일이에요. 주소를 다시 확인해 주세요." } };
    if (error.code === "weak_password") return { errors: { password: "쉽게 추측할 수 있는 비밀번호예요. 더 어렵게 정해 주세요." } };
    if (error.code === "over_request_rate_limit") return { message: "짧은 시간에 여러 번 시도했어요. 몇 분 뒤 다시 눌러 주세요." };
    return { message: "가입하지 못했어요. 적은 내용은 그대로 있으니 잠시 뒤 다시 시도해 주세요." };
  }
  return { to: data.session ? "/studio?tab=settings" : "/login" };
}
