import { GOOGLE_LOGIN } from "./site";
import { CAREERS, RATE_ERROR, isRate, isSlug, manToWon } from "./studio";

/** 가입 칸. 화면에 나오는 순서대로 적어서, 틀린 칸도 이 순서로 알려줘요 */
export const JOIN_FIELDS = {
  email: "이메일",
  password: "비밀번호",
  password_again: "비밀번호 확인",
  studio_name: "스튜디오 이름",
  designer_name: "디자이너 이름",
  slug: "견적 주소",
  career: "경력",
  rate_small: "1인·중소기업 고객 단가",
  rate_large: "중견·대기업 고객 단가",
  agree: "Beta 이용 동의",
  privacy: "고객 정보 처리 동의",
} as const;
export type JoinField = keyof typeof JOIN_FIELDS;
export type JoinValues = Record<JoinField, string>;
export type JoinErrors = Partial<Record<JoinField, string>>;
/** Google로 가입하면 이메일과 비밀번호 칸이 없어요 */
const ACCOUNT: JoinField[] = ["email", "password", "password_again"];
export const JOIN_KEYS = (Object.keys(JOIN_FIELDS) as JoinField[]).filter((k) => !GOOGLE_LOGIN || !ACCOUNT.includes(k));
export const SLUG_TAKEN = "이미 쓰고 있는 주소예요. 다른 주소를 적어 주세요.";

const EMAIL = /^[A-Za-z0-9_%+-]+(\.[A-Za-z0-9_%+-]+)*@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

/** 이메일이 틀린 이유. 맞으면 빈 글자. 가입, 챗봇, 설정이 같이 써요 */
export function emailError(v: string) {
  const [id, domain] = v.split("@");
  if (!id) return "이메일 아이디를 적어 주세요.";
  if (!domain) return "@ 뒷부분을 골라 주세요.";
  if (/[^\x21-\x7e]/.test(v)) return "이메일은 띄어쓰기 없이 영문과 숫자로 적어 주세요.";
  return EMAIL.test(v) && v.length <= 200 ? "" : "이메일 주소를 다시 확인해 주세요. 예: name@gmail.com";
}

export const PASSWORD_RULE = "10자 이상, 영문과 숫자를 모두 넣어 주세요.";

/** 비밀번호가 틀린 이유. 맞으면 빈 글자. 화면과 서버가 같이 써요 */
export function passwordError(v: string, mail = "") {
  if (!v) return "비밀번호를 적어 주세요.";
  if (v.length < 10) return `${10 - v.length}자 더 적어 주세요. 10자 이상이어야 해요.`;
  if (!/[A-Za-z]/.test(v)) return "영문을 한 글자 이상 넣어 주세요.";
  if (!/\d/.test(v)) return "숫자를 한 글자 이상 넣어 주세요.";
  if (new TextEncoder().encode(v).length > 72) return "비밀번호가 너무 길어요. 영문 72자 안으로 적어 주세요.";
  if (v.toLowerCase() === mail.toLowerCase()) return "이메일과 다른 비밀번호로 정해 주세요.";
  return "";
}

function slug(v: string) {
  if (!v) return "견적 주소를 적어 주세요.";
  if (/[^a-z0-9-]/.test(v)) return "영문 소문자, 숫자, -만 쓸 수 있어요.";
  return isSlug(v) ? "" : "2자에서 40자 사이로 적어 주세요.";
}

/** 틀린 칸과 이유. 화면과 서버가 같은 규칙을 써요 */
export function checkJoin(v: JoinValues): JoinErrors {
  const text = (value: string, max: number, name: string) => (!value.trim() ? `${name} 적어 주세요.` : value.trim().length > max ? `${max}자 안으로 적어 주세요.` : "");
  const rate = (value: string) => (isRate(manToWon(value)) ? "" : RATE_ERROR);
  const all: Record<JoinField, string> = {
    // Google 가입에는 이메일과 비밀번호 칸이 없어서 값이 비어 있어요
    email: emailError(v.email ?? ""),
    password: passwordError(v.password ?? "", v.email ?? ""),
    password_again: !v.password_again ? "비밀번호를 한 번 더 적어 주세요." : v.password === v.password_again ? "" : "비밀번호가 서로 달라요. 똑같이 적어 주세요.",
    studio_name: text(v.studio_name, 60, "스튜디오 이름을"),
    designer_name: text(v.designer_name, 30, "디자이너 이름을"),
    slug: slug(v.slug),
    career: CAREERS.some((c) => c.value === v.career) ? "" : "경력을 골라 주세요.",
    rate_small: v.rate_small.trim() ? rate(v.rate_small) : "하루 단가를 적어 주세요.",
    rate_large: v.rate_large.trim() ? rate(v.rate_large) : "",
    agree: v.agree ? "" : "가입하려면 동의가 필요해요.",
    privacy: v.privacy ? "" : "가입하려면 동의가 필요해요.",
  };
  return Object.fromEntries(JOIN_KEYS.filter((k) => all[k]).map((k) => [k, all[k]]));
}

/** 자주 쓰는 이메일 주소를 잘못 친 것 같으면 맞는 주소를 알려줘요. gmial.com → gmail.com */
export function similarDomain(domain: string, known: string[]) {
  const d = domain.trim().toLowerCase();
  if (d.length < 5 || known.includes(d)) return "";
  return known.find((k) => distance(d, k) <= 2) ?? "";
}
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
