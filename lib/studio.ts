// 디자이너(스튜디오) 정보. FLOW STUDIO는 여기 적힌 값을 쓰고, Beta 디자이너는 DB에 저장한 설정을 써요 (docs/decisions.md D38)

/** 견적 조건. 견적을 저장할 때 답변에 함께 남겨서, 나중에 설정을 고쳐도 보낸 견적은 그대로예요 */
export type Terms = {
  /** 하루 단가 (원, VAT 포함): 1인·중소기업 / 중견·대기업 */
  small: number;
  large: number;
  /** 이 날까지 예약이 찼어요 (YYYY-MM-DD). 없으면 빈 글자 */
  bookedUntil: string;
  /** 수정 횟수. 0이면 작업 기간 내 제한 없음 */
  revisions: number;
  /** 납품 후 수정해 주는 기간 (일). 0이면 없음 */
  afterDays: number;
  /** 착수금 (%) */
  upfront: number;
  /** 원본 파일을 드리는지 */
  source: boolean;
};

export type Studio = {
  /** 견적 주소 /s/[slug] */
  slug: string;
  name: string;
  designer: string;
  /** 고객이 문의할 이메일 */
  email: string | null;
  greeting: string;
  /** 대표 색 (#rrggbb) */
  color: string | null;
  /** 로고 그림 (data 주소) */
  logo: string | null;
  /** null이면 FLOW STUDIO 단가와 조건 (lib/pricing.ts) */
  terms: Terms | null;
  /** 견적서에 보여줄 실무 경력. 예: "4–6년". 모르면 null */
  career: string | null;
  /** 경력과 함께 보여줄 대표 작업 (사실만) */
  works?: string[];
  /** Beta로 앞으로 받을 수 있는 견적 수. null이면 제한 없음 */
  quotesLeft: number | null;
};

/** Beta 계정 하나로 받을 수 있는 견적 수. DB의 처음 값(0009)과 같아야 해요 */
export const BETA_QUOTES = 5;

export const FLOW_SLUG = "flowstudio";
const greet = (designer: string) =>
  `안녕하세요, ${designer} designer예요. 의뢰서를 붙여넣거나 몇 가지만 답해 주시면 바로 견적서를 보여드릴게요.`;

export const FLOW_STUDIO: Studio = {
  slug: FLOW_SLUG,
  name: "FLOW STUDIO",
  designer: "소현",
  email: null,
  greeting: greet("소현"),
  color: null,
  logo: null,
  terms: null,
  career: "6년",
  // 근거: lib/projects.ts의 프로젝트와 맡은 역할
  works: [
    "댕냥어보 캠페인 웹사이트를 기획부터 UX/UI, 퍼블리싱까지 혼자 맡았어요.",
    "공공 환경보건 데이터 서비스의 디자인 시스템과 화면 60장을 만들었어요.",
    "ABC MART × 나이키 팝업 키오스크의 화면 설계, UI, 일러스트, 모션에 참여했어요.",
  ],
  quotesLeft: null,
};

export const isSlug = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9-]{2,40}$/.test(v);
export const isColor = (v: string) => /^#[0-9a-f]{6}$/.test(v);
export const LOGO_MAX = 140_000;
export const isLogo = (v: string) => v.length <= LOGO_MAX && /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v);
export const RATE_MIN = 10_000;
export const RATE_MAX = 10_000_000;
export const RATE_ERROR = "하루 단가는 만 원 단위로 1에서 1,000 사이로 적어 주세요. 20만 원이면 20이에요.";
/** "38.5" → 385000. 숫자가 아니면 NaN. 소수는 1원까지 맞게 네 자리까지 받아요 */
export const manToWon = (v: string) => {
  const t = v.replace(/[,\s]|만\s*원?$/g, "");
  return /^\d{1,8}(\.\d{1,4})?$/.test(t) ? Math.round(Number(t) * 10_000) : NaN;
};
export const isRate = (n: number) => Number.isInteger(n) && n >= RATE_MIN && n <= RATE_MAX;
export const CAREERS = [
  { value: "1-3", label: "1–3년" },
  { value: "4-6", label: "4–6년" },
  { value: "7+", label: "7년 이상" },
];

/** DB의 studios 한 줄 */
export type StudioRow = {
  slug: string;
  name: string;
  designer_name: string | null;
  contact_email: string | null;
  rate_small: number | null;
  rate_large: number | null;
  booked_until: string | null;
  revisions: number;
  after_days: number;
  upfront: number;
  source_files: boolean;
  greeting: string | null;
  brand_color: string | null;
  logo: string | null;
  quotes_left: number | null;
};

export function toStudio(r: StudioRow, career: string | null = null): Studio | null {
  if (!r.rate_small || !r.rate_large) return null;
  const designer = r.designer_name ?? r.name;
  return {
    slug: r.slug,
    name: r.name,
    designer,
    email: r.contact_email,
    greeting: r.greeting || defaultGreeting(designer),
    color: r.brand_color,
    logo: r.logo,
    terms: {
      small: r.rate_small,
      large: r.rate_large,
      bookedUntil: r.booked_until ?? "",
      revisions: r.revisions,
      afterDays: r.after_days,
      upfront: r.upfront,
      source: r.source_files,
    },
    career: CAREERS.find((c) => c.value === career)?.label ?? null,
    quotesLeft: r.quotes_left,
  };
}
export const defaultGreeting = (designer: string) =>
  `안녕하세요, ${designer} 디자이너예요. 의뢰서를 붙여넣거나 몇 가지만 답해 주시면 바로 견적서를 보여드릴게요.`;

/** 회사 규모와 상관없이 단가가 같은지. 같으면 규모를 물을 필요가 없어요 */
export const isFlatRate = (t: Terms | null) => t !== null && t.small === t.large;

/** 저장된 견적서 주소의 앞부분. 뒤에 견적 번호를 붙여요 */
export const quoteBase = (slug: string) => (slug === FLOW_SLUG ? "/q/" : `/s/${slug}/q/`);
/** 새 견적을 받는 주소 */
export const chatPath = (slug: string) => (slug === FLOW_SLUG ? "/quote" : `/s/${slug}`);

/** 답변에 함께 저장하는 견적 조건 */
export const withTerms = <T extends Record<string, unknown>>(a: T, terms: Terms | null): T & { studio_terms?: string } => {
  const { studio_terms: _old, ...rest } = a;
  void _old;
  return (terms ? { ...rest, studio_terms: JSON.stringify(terms) } : rest) as T & { studio_terms?: string };
};

/** 저장된 견적 조건. 없으면(FLOW STUDIO 견적) null */
export function termsOf(a: { studio_terms?: unknown }): Terms | null {
  if (typeof a.studio_terms !== "string") return null;
  try {
    const t = JSON.parse(a.studio_terms) as Terms;
    return t && t.small > 0 && t.large > 0 ? t : null;
  } catch {
    return null;
  }
}
