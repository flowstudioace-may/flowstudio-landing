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

/** 가입의 마지막 단계. Google로 로그인한 사람의 스튜디오를 만들어요 (0012) */
export async function join(sent: JoinValues): Promise<JoinResult> {
  const v = Object.fromEntries(JOIN_KEYS.map((k) => [k, String(sent?.[k] ?? "").trim()])) as JoinValues;
  const errors = checkJoin(v);
  if (Object.keys(errors).length) return { errors };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) return { message: "로그인이 풀렸어요. 새 탭에서 다시 로그인한 뒤, 이 화면에서 한 번 더 눌러 주세요." };

  const { data, error } = await supabase.rpc("create_studio", {
    p_slug: v.slug,
    p_name: v.studio_name,
    p_designer: v.designer_name,
    p_rate_small: manToWon(v.rate_small),
    p_rate_large: manToWon(v.rate_large || v.rate_small),
    p_career: v.career,
  });
  if (error) {
    console.error("[join]", error.code ?? error.message);
    return { message: "가입하지 못했어요. 적은 내용은 그대로 있으니 잠시 뒤 다시 시도해 주세요." };
  }
  if (data === "slug") return { errors: { slug: SLUG_TAKEN } };
  // 'exists': 두 번 눌렀거나 다른 창에서 이미 만든 경우라서 그대로 들어가요
  return { to: data === "exists" ? "/studio" : "/studio?tab=settings" };
}
