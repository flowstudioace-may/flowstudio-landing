"use server";

import { redirect } from "next/navigation";
import { CAREERS, RATE_MAX, RATE_MIN, isSlug } from "@/lib/studio";
import { createClient } from "@/lib/supabase/server";

/** at: 답을 보낸 시각. 화면이 적은 내용을 다시 채울 때 써요 */
export type JoinState = { message: string; values: Record<string, string>; at: number };

const won = (v: string) => Number(v.replace(/[,\s원]/g, ""));
const isRate = (n: number) => Number.isInteger(n) && n >= RATE_MIN && n <= RATE_MAX;

/** 초대 코드로 가입. 계정과 스튜디오는 DB가 한 번에 만들어요. 코드가 틀리면 계정도 생기지 않아요 (0009) */
export async function join(_prev: JoinState, form: FormData): Promise<JoinState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const password = String(form.get("password") ?? "");
  const values = Object.fromEntries(
    ["code", "email", "studio_name", "designer_name", "slug", "rate_small", "rate_large", "career", "agree", "privacy", "stats"].map((k) => [k, get(k)]),
  );
  // 비밀번호는 화면으로 돌려보내지 않아요
  const fail = (message: string): JoinState => ({ message, values, at: Date.now() });

  const code = values.code.toUpperCase().replace(/[\s-]/g, "");
  const small = won(values.rate_small);
  const large = won(values.rate_large || values.rate_small);
  if (!/^[A-HJ-NP-Z2-9]{12}$/.test(code)) return fail("초대 코드를 확인해 주세요. 영문과 숫자 12자리예요.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.email.length > 200) return fail("이메일을 확인해 주세요.");
  if (password.length < 10) return fail("비밀번호는 10자 이상으로 정해 주세요.");
  if (!values.studio_name || values.studio_name.length > 60) return fail("스튜디오 이름을 60자 안으로 적어 주세요.");
  if (!values.designer_name || values.designer_name.length > 30) return fail("디자이너 이름을 30자 안으로 적어 주세요.");
  if (!isSlug(values.slug)) return fail("견적 주소는 영문 소문자, 숫자, -로 2–40자예요.");
  if (!isRate(small) || !isRate(large)) return fail("하루 단가를 1만 원에서 1,000만 원 사이로 적어 주세요.");
  if (!CAREERS.some((c) => c.value === values.career)) return fail("경력을 골라 주세요.");
  if (!values.agree || !values.privacy) return fail("꼭 필요한 동의 두 가지를 확인해 주세요.");

  const supabase = await createClient();
  const { data: check, error: checkError } = await supabase.rpc("check_invite", { p_code: code, p_slug: values.slug });
  if (checkError) {
    console.error("[join] 확인", checkError.message);
    return fail("지금은 가입할 수 없어요. 잠시 뒤 다시 시도해 주세요.");
  }
  if (check === "code") return fail("쓸 수 없는 초대 코드예요. 이미 썼거나 잘못 적은 코드일 수 있어요.");
  if (check === "slug") return fail("이미 쓰고 있는 견적 주소예요. 다른 주소를 적어 주세요.");

  const { data, error } = await supabase.auth.signUp({
    email: values.email,
    password,
    options: {
      data: {
        invite_code: code,
        slug: values.slug,
        studio_name: values.studio_name,
        designer_name: values.designer_name,
        rate_small: small,
        rate_large: large,
        career: values.career,
        share_stats: Boolean(values.stats),
      },
    },
  });
  if (error) {
    console.error("[join] 가입", error.code ?? error.message);
    if (error.code === "user_already_exists") return fail("이미 가입한 이메일이에요. 로그인해 주세요.");
    if (error.code === "weak_password") return fail("더 어려운 비밀번호로 정해 주세요.");
    return fail("가입하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
  }
  redirect(data.session ? "/studio?tab=settings" : "/login");
}
