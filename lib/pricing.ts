// 단가표와 견적 계산 규칙
// 근거 문서: docs/05_pricing-and-slots.md
// ⚠️ 여기 적힌 작업 일수(days)는 처음 값이에요. 실제로 쓰는 값은 대시보드의 "공수일" 탭에서 고쳐요 (lib/work-days.ts)

import { OTHER_MAX, hasOther, isAppRequest, isEarlyStart, skippedQuestions } from "./questions";
import { termsOf, type Terms } from "./studio";
import { compareWithStandard, type StandardComparison } from "./wage-standard";

export type CompanySize = "small" | "large";

/** FLOW STUDIO 일단가 (VAT 포함), 2026-12-05 확정. Beta 디자이너의 단가는 답변의 studio_terms에 있어요 */
export const DAY_RATE: Record<CompanySize, number> = {
  small: 220_000, // 1인·중소기업
  large: 330_000, // 중견·대기업
};

export const COMPANY_SIZE_LABEL: Record<CompanySize, string> = {
  small: "1인·중소기업",
  large: "중견·대기업",
};

/**
 * 단가표 버전. 새 견적의 답변에 함께 저장해요.
 * 저장된 견적은 열 때마다 다시 계산하기 때문에, 버전이 없는 예전 견적은 LEGACY_DAYS로 계산해서 금액이 바뀌지 않게 해요.
 */
export const PRICING_VERSION = "2";

/** 자동 발송 상한 (결정 필요, 임시값) */
export const AUTO_SEND_LIMIT = 5_000_000;
/** 견적 유효기간 (결정 필요, 임시값) */
export const VALID_DAYS = 14;

export type PriceItem = {
  label: string;
  /** 작업 일수 [가정]. null이면 custom (직접 검토) */
  days: number | null;
  /** 기본 패키지인지 옵션인지 */
  kind: "base" | "option" | "custom";
};

export const ITEMS = {
  // 공통
  extra_concept: { label: "추가 시안", days: 1.5, kind: "option" },
  // 브랜딩
  brand_logo: { label: "로고 디자인 (시안 2안)", days: 2, kind: "base" },
  brand_bi: { label: "브랜드 세트 (로고 + 컬러 + 서체 + 기본 응용 3종)", days: 7, kind: "base" },
  brand_guide: { label: "브랜드 가이드북 (20p 내외)", days: 4, kind: "option" },
  // 브랜드 세트에 이미 색·서체 규칙이 있어서, 문서로 정리하는 일수만 더해요
  brand_guide_bi: { label: "브랜드 가이드북 (브랜드 세트 규칙 정리)", days: 1.5, kind: "option" },
  brand_mascot: { label: "마스코트 (기본형 1, 표정 4, 포즈 3)", days: 2, kind: "option" },
  brand_card: { label: "명함 (앞뒤)", days: 1, kind: "option" },
  brand_sns: { label: "SNS 프로필·템플릿 세트 (5종)", days: 2, kind: "option" },
  brand_stationery: { label: "서식류 (레터헤드, 봉투 등)", days: 0.5, kind: "option" },
  brand_naming: { label: "네이밍", days: null, kind: "custom" },
  // 웹
  web_landing: { label: "원페이지 랜딩 디자인 (반응형)", days: 6, kind: "base" },
  web_site: { label: "브랜드 사이트 디자인 (메인 + 서브 3p)", days: 7, kind: "base" },
  web_page_add: { label: "서브페이지 추가", days: 0.5, kind: "option" },
  web_cms: { label: "기능 개발 (로그인·결제·게시판 등)", days: null, kind: "custom" },
  // 상세페이지
  detail_basic: { label: "상세페이지 (섹션 10개 내외)", days: 3, kind: "base" },
  detail_plan: { label: "상세페이지 기획 (구성안, 카피 초안)", days: 1.5, kind: "option" },
  detail_variant: { label: "플랫폼별 변형", days: 0.5, kind: "option" },
  detail_retouch: { label: "제품 누끼·보정", days: 0.1, kind: "option" },
  detail_banner: { label: "썸네일·배너 세트 (5종)", days: 1, kind: "option" },
  detail_shoot: { label: "제품 촬영", days: null, kind: "custom" },
  // 인쇄·패키지
  print_leaflet: { label: "리플렛·전단", days: 2, kind: "base" },
  print_brochure: { label: "브로슈어 (8p 기준)", days: 5, kind: "base" },
  print_page_add: { label: "브로슈어 페이지 추가", days: 0.5, kind: "option" },
  print_poster: { label: "포스터", days: 1.5, kind: "base" },
  pkg_box: { label: "패키지 박스 (전개도 포함)", days: 6, kind: "base" },
  pkg_sku_add: { label: "패키지 SKU 바리에이션", days: 1, kind: "option" },
  pkg_label: { label: "라벨·스티커", days: 1.5, kind: "base" },
  print_supervise: { label: "인쇄 감리", days: 1, kind: "option" },
} satisfies Record<string, PriceItem>;

export type ItemId = keyof typeof ITEMS;

/** 2026-12-21 이전 견적의 작업 일수 (버전 1) */
const LEGACY_DAYS: Partial<Record<ItemId, number>> = { brand_bi: 12, web_site: 12, web_page_add: 1.5 };
/** 공수일을 견적에 함께 저장하기 전(work_days가 없는 견적)의 작업 일수. 로고는 2026-12-21에 5일 → 2일 */
const UNSAVED_DAYS: Partial<Record<ItemId, number>> = { brand_logo: 5 };

/** 퍼센트로 붙는 옵션: 디자인 일수 × 비율 [가정] */
export const RATIO_OPTIONS = {
  web_publish: { label: "퍼블리싱 (HTML/CSS/JS)", ratio: 0.6 },
  web_nocode: { label: "노코드 구축 (Framer / Webflow / 아임웹)", ratio: 0.4 },
  web_i18n: { label: "다국어 버전 추가 (번역문은 고객 제공)", ratio: 0.3 },
} as const;

/** 작업별 공수일. RATIO_OPTIONS는 퍼센트로 적어요 (60 = 60%) */
export type WorkDays = Record<string, number>;

const DEFAULT_DAYS: WorkDays = Object.fromEntries([
  ...Object.entries(ITEMS).flatMap(([id, item]) => (item.days === null ? [] : [[id, item.days]])),
  ...Object.entries(RATIO_OPTIONS).map(([id, o]) => [id, Math.round(o.ratio * 100)]),
]);

/** 공수일로 쓸 수 있는 값인지. 0보다 크고 100 이하, 소수는 한 자리까지 */
export const isWorkDay = (v: unknown) => /^\d{1,3}(\.\d)?$/.test(String(v).trim()) && Number(v) > 0 && Number(v) <= 100;

/** 저장된 값에서 쓸 수 있는 것만 처음 값 위에 덮어요 */
export function resolveDays(saved: unknown): WorkDays {
  const s = (saved && typeof saved === "object" ? saved : {}) as Record<string, unknown>;
  return Object.fromEntries(Object.entries(DEFAULT_DAYS).map(([id, d]) => [id, isWorkDay(s[id]) ? Number(s[id]) : d]));
}

type WorkRow = { id: string; label: string; /** 무엇 하나의 공수일인지 */ per?: string; percent?: boolean };
const PER: Partial<Record<ItemId, string>> = {
  extra_concept: "1안",
  web_page_add: "1페이지",
  detail_basic: "상품 1개",
  detail_plan: "상품 1개",
  detail_variant: "1곳",
  detail_retouch: "1컷",
  print_page_add: "1페이지",
  pkg_sku_add: "1종",
};
const rowsOf = (test: RegExp): WorkRow[] =>
  (Object.keys(ITEMS) as ItemId[])
    .filter((id) => test.test(id) && ITEMS[id].days !== null)
    .map((id) => ({ id, label: ITEMS[id].label, per: PER[id] }));

/** 대시보드에서 고치는 순서 */
export const WORK_GROUPS: { title: string; items: WorkRow[] }[] = [
  { title: "브랜딩", items: rowsOf(/^(brand_|extra_concept)/) },
  { title: "웹사이트", items: [...rowsOf(/^web_/), ...Object.entries(RATIO_OPTIONS).map(([id, o]) => ({ id, label: o.label, percent: true }))] },
  { title: "상세페이지", items: rowsOf(/^detail_/) },
  { title: "인쇄·패키지", items: rowsOf(/^(print_|pkg_)/) },
];

/** 견적 답변에 함께 저장하는 공수일. 나중에 공수일을 고쳐도 이 견적의 금액은 그대로예요 */
export const withWorkDays = (a: Answers, days: WorkDays): Answers => ({ ...a, work_days: JSON.stringify(days) });

function savedDays(a: Answers): WorkDays | null {
  if (typeof a.work_days !== "string") return null;
  try {
    return resolveDays(JSON.parse(a.work_days));
  } catch {
    return null;
  }
}

/** 할증은 2026-12-21에 모두 없앴어요. 그 전에 보낸 견적(work_days가 없는 견적)을 다시 계산할 때만 써요 */
export const RUSH = {
  rush_2w: { label: "급행 할증 (2주 미만)", rate: 0.3 },
  rush_1w: { label: "초급행 할증 (1주 미만)", rate: 0.5 },
} as const;

// ───────────────────────── 견적 계산 ─────────────────────────

export type Answers = Record<string, string | string[] | undefined>;

export type QuoteLine = {
  /** 항목 이름표 (ITEMS·RATIO_OPTIONS의 이름이나 "other"). 범위를 줄일 때 써요 */
  id: string;
  label: string;
  qty: number;
  days: number | null; // 한 줄 전체 일수
  amount: number | null; // null이면 직접 검토
  isBase: boolean;
};

export type Quote = {
  companySize: CompanySize;
  dayRate: number;
  lines: QuoteLine[];
  totalDays: number;
  subtotal: number;
  rush: { label: string; amount: number } | null;
  /** 이미 찬 기간에 시작하고 싶어 함. 일정은 통화한 뒤 정해요 */
  earlyStart: boolean;
  /** 시작일 할증을 통화로 정하기로 한 예전 견적인지. 새 견적은 할증이 없어요 */
  earlySurcharge: boolean;
  /** 단가표로 계산할 수 없는 의뢰(앱, 기타만 고른 경우). total은 고객에게 보여주지 않아요 */
  noPrice: boolean;
  total: number;
  includes: string[];
  excludes: string[];
  assumptions: string[];
  /** 자동 발송 불가 사유. 비어 있으면 자동 발송 가능 */
  reviewReasons: string[];
  /** 고객이 고른 예산의 상한. 모르거나 상한이 없으면 null */
  budgetMax: number | null;
  /** 작업 기간 내에는 수정 횟수 제한이 없어요. 2026-12-21 이전 견적은 2회까지였어요 */
  unlimitedRevisions: boolean;
  /** Beta 디자이너의 견적 조건. FLOW STUDIO 견적은 null */
  terms: Terms | null;
  /** 같은 일수를 KOSA 평균임금(인건비)으로 계산했을 때와 비교 */
  standard: StandardComparison | null;
};

const one = (a: Answers, key: string) => {
  const v = a[key];
  return Array.isArray(v) ? v[0] : v;
};
const many = (a: Answers, key: string) => {
  const v = a[key];
  return Array.isArray(v) ? v : v ? [v] : [];
};

// ── 범위 줄이기: 고객이 견적서에서 항목을 빼거나 수량을 줄인 것 (decisions.md D33)

/** 한 번에 줄이는 수량. 브로슈어는 4쪽씩, 누끼는 10컷씩 */
const STEP: Record<string, number> = { print_page_add: 4, detail_retouch: 10 };
export const scopeStep = (id: string) => STEP[id] ?? 1;

/** 답변의 scope는 ["web_page_add:1", "web_publish:0"]처럼 남길 수량이에요. 0이면 뺀 항목 */
const scopeOf = (a: Answers): Record<string, number> =>
  Object.fromEntries(
    many(a, "scope").flatMap((s) => {
      const m = /^([a-z0-9_]+):(\d{1,3})$/.exec(s);
      return m ? [[m[1], Number(m[2])]] : [];
    }),
  );

/** 이미 줄인 범위에 더 줄인 것을 합쳐요 */
export const withScope = (a: Answers, picked: Record<string, number>): Answers => ({
  ...a,
  scope: Object.entries({ ...scopeOf(a), ...picked }).map(([id, qty]) => `${id}:${qty}`),
});

const PRICE_KEYS = ["service_types", "company_size", "pricing_version", "work_days", "studio_terms", "scope", "deadline", "start_date", "start_early", "budget_range", "other_work"];
/** 금액 계산에 필요한 답만. 이름, 연락처, 의뢰서가 브라우저로 넘어가지 않게 해요 */
export const priceAnswers = (a: Answers): Answers =>
  Object.fromEntries(
    Object.entries(a).filter(([k]) => PRICE_KEYS.includes(k) || (/^(brand|web|detail|print|pkg)_/.test(k) && !k.startsWith("brand_story"))),
  );

/** 1만 원 단위 반올림 [가정] */
export const roundWon = (n: number) => Math.round(n / 10_000) * 10_000;

export const formatWon = (n: number) => `${n.toLocaleString("ko-KR")}원`;

export const formatDays = (d: number) =>
  `${Number.isInteger(d) ? d : d.toFixed(1).replace(/\.0$/, "")}일`;

/** 예산 구간의 상한 (원). 모름이면 null */
export const BUDGET_MAX: Record<string, number | null> = {
  "50만 원 미만": 500_000,
  "50–150만 원": 1_500_000,
  "150–300만 원": 3_000_000,
  "300–700만 원": 7_000_000,
  "700만 원 이상": null,
  "모르겠어요": null,
};

/** Beta 디자이너가 설정에서 정한 포함 내용 */
const termIncludes = (t: Terms) => [
  ...(t.source ? ["원본 파일"] : []),
  t.revisions ? `수정 ${t.revisions}회` : "작업 기간 내 수정 (횟수 제한 없음)",
  ...(t.afterDays ? [`납품 후 ${t.afterDays}일까지 디자인 수정`] : []),
];

export function calculateQuote(a: Answers): Quote {
  const companySize: CompanySize = one(a, "company_size") === "large" ? "large" : "small";
  const terms = termsOf(a);
  const dayRate = (terms ?? DAY_RATE)[companySize];
  // 고객이 줄인 범위. 정하지 않은 항목은 그대로 둬요
  const scope = scopeOf(a);
  const cut = (id: string, qty: number) => Math.max(0, Math.min(qty, scope[id] ?? qty));
  // 기본 작업을 빼면 딸린 항목도 함께 빠져요
  const baseOf: Record<string, ItemId> = {
    branding: one(a, "brand_scope") === "bi" ? "brand_bi" : "brand_logo",
    web: one(a, "web_type") === "site" ? "web_site" : "web_landing",
    detail: "detail_basic",
  };
  const services = many(a, "service_types").filter((s) => !baseOf[s] || cut(baseOf[s], 1) > 0);
  const legacy = one(a, "pricing_version") !== PRICING_VERSION;
  const own = savedDays(a);
  const daysOf = (id: ItemId): number | null =>
    own?.[id] ?? (legacy ? LEGACY_DAYS[id] : undefined) ?? UNSAVED_DAYS[id] ?? ITEMS[id].days;
  const ratioOf = (id: keyof typeof RATIO_OPTIONS) => (own ? own[id] / 100 : RATIO_OPTIONS[id].ratio);

  type Raw = { id: string; label: string; qty: number; unitDays: number | null; isBase: boolean };
  const raw: Raw[] = [];
  // 지금 계산 중인 작업의 디자인 분야 (아래 작업 종류마다 바뀜)
  /** 줄인 범위를 반영해 넣고, 실제로 들어간 수량을 돌려줘요 */
  const add = (id: ItemId, wanted = 1) => {
    const qty = cut(id, wanted);
    if (qty <= 0) return 0;
    const item: PriceItem = ITEMS[id];
    raw.push({ id, label: item.label, qty, unitDays: daysOf(id), isBase: item.kind === "base" });
    return qty;
  };

  const includes = terms ? termIncludes(terms) : ["원본 파일", legacy ? "수정 2회" : "작업 기간 내 수정 (횟수 제한 없음)", legacy ? "납품 후 2주 경미 수정" : "납품 후 7일까지 디자인 수정"];
  const excludes = [...(terms && !terms.source ? ["원본 파일"] : []), "유료 폰트·이미지 라이선스"];
  const assumptions: string[] = [];
  const reviewReasons: string[] = [];

  // 브랜딩
  if (services.includes("branding")) {
    const isSet = one(a, "brand_scope") === "bi";
    add(isSet ? "brand_bi" : "brand_logo");
    const addons = many(a, "brand_addons");
    if (addons.includes("guide")) add(isSet && !legacy ? "brand_guide_bi" : "brand_guide");
    if (addons.includes("card")) {
      // 명함은 브랜드 세트의 '기본 응용 3종'에 들어가서 두 번 받지 않아요
      if (isSet && !legacy) includes.push("명함 (브랜드 세트의 응용 3종 중 1종)");
      else add("brand_card");
    }
    if (addons.includes("mascot")) add("brand_mascot");
    if (addons.includes("sns")) add("brand_sns");
    if (addons.includes("stationery")) add("brand_stationery");
    if (addons.includes("naming") && add("brand_naming")) {
      reviewReasons.push("네이밍은 디자이너가 직접 확인해야 해요");
    }
    const concepts = Number(one(a, "brand_concepts") ?? 2);
    const extraConcepts = add("extra_concept", concepts - 2);
    includes.push(`로고 시안 ${concepts > 2 ? 2 + extraConcepts : concepts}안`);
    assumptions.push(one(a, "brand_stage") === "renewal" ? "기존 브랜드 리뉴얼 (기존 로고 파일 제공)" : one(a, "brand_stage") ? "새 브랜드" : "새 브랜드 기준");
    excludes.push("간판·인쇄물 제작비");
  }

  // 웹
  if (services.includes("web")) {
    const isSite = one(a, "web_type") === "site";
    const baseId: ItemId = isSite ? "web_site" : "web_landing";
    add(baseId);
    let designDays = daysOf(baseId) ?? 0;
    if (isSite) {
      const extra = add("web_page_add", Number(one(a, "web_pages_extra") ?? 0));
      designDays += extra * (daysOf("web_page_add") ?? 0);
    }
    const build = one(a, "web_build");
    const buildId = build === "code" ? "web_publish" : "web_nocode";
    if ((build === "code" || build === "nocode") && cut(buildId, 1)) {
      raw.push({ id: buildId, label: RATIO_OPTIONS[buildId].label, qty: 1, unitDays: designDays * ratioOf(buildId), isBase: false });
    } else {
      assumptions.push("디자인만 진행 (개발·구축은 별도)");
    }
    const langs = cut("web_i18n", Number(one(a, "web_lang") ?? 1) - 1);
    if (one(a, "web_lang") === undefined) assumptions.push("한국어 사이트");
    if (langs > 0) {
      raw.push({ id: "web_i18n", label: RATIO_OPTIONS.web_i18n.label, qty: langs, unitDays: designDays * ratioOf("web_i18n"), isBase: false });
    }
    if (one(a, "web_features") === undefined) assumptions.push("로그인·결제·게시판 같은 기능이 없는 기준");
    const features = many(a, "web_features").filter((f) => f !== "none");
    if (features.length > 0 && add("web_cms")) {
      reviewReasons.push("기능 개발은 범위에 따라 달라서 디자이너가 직접 확인해야 해요");
    }
    const content = one(a, "web_content");
    if (content !== "ready") {
      excludes.push("카피라이팅·사진 촬영");
      assumptions.push(
        content === "partial"
          ? "텍스트·사진은 일부만 준비됨"
          : content === undefined
            ? "텍스트·사진 준비 여부는 확인 필요"
            : "텍스트·사진은 아직 없음",
      );
    }
    excludes.push("도메인·호스팅 비용");
  }

  // 상세페이지
  if (services.includes("detail")) {
    const count = add("detail_basic", Number(one(a, "detail_count") ?? 1));
    const planned = one(a, "detail_plan") === "yes" && add("detail_plan", count) > 0;
    if (!planned) assumptions.push("상품 설명 원고는 고객이 제공");
    const platforms = many(a, "detail_platform");
    if (platforms.length === 0) assumptions.push("판매처 1곳 기준");
    add("detail_variant", Math.max(0, platforms.length - 1) * count);
    const photos = one(a, "detail_photos");
    if (photos === "retouch") {
      const cuts = add("detail_retouch", 10 * count);
      if (cuts === 10 * count) assumptions.push("누끼·보정은 상품당 10컷 기준");
      else assumptions.push(cuts > 0 ? `누끼·보정은 모두 ${cuts}컷 기준` : "고객이 제공한 제품 사진 사용");
    } else if (photos === "none") {
      if (add("detail_shoot")) reviewReasons.push("제품 촬영은 디자이너가 직접 확인해야 해요");
      else assumptions.push("제품 사진은 고객이 제공");
    } else {
      assumptions.push("고객이 제공한 제품 사진 사용");
    }
    if (one(a, "detail_banner") === "yes") add("detail_banner");
  }

  // 인쇄·패키지
  if (services.includes("print")) {
    const items = many(a, "print_item");
    const before = raw.length;
    // 명함은 브랜딩에서 이미 골랐으면 두 번 받지 않아요
    if (items.includes("card") && !(services.includes("branding") && many(a, "brand_addons").includes("card"))) add("brand_card");
    if (items.includes("leaflet")) add("print_leaflet");
    if (items.includes("brochure") && add("print_brochure")) {
      const pages = Number(one(a, "print_pages") ?? 8);
      add("print_page_add", Math.max(0, pages - 8));
      if (one(a, "print_pages") === undefined) assumptions.push("브로슈어 8p 기준");
    }
    if (items.includes("poster")) add("print_poster");
    if (items.includes("box") && add("pkg_box")) {
      add("pkg_sku_add", Number(one(a, "pkg_sku") ?? 1) - 1);
    }
    if (items.includes("label")) add("pkg_label");
    // 인쇄물을 모두 빼면 감리와 인쇄비 안내도 필요 없어요
    const printing = raw.length > before || Object.keys(scope).length === 0;
    if (one(a, "print_supervise") === "yes" && printing) add("print_supervise");
    if (printing) excludes.push("인쇄비");
  }

  // 목록에 없는 작업은 금액을 비워 두고 디자이너가 확인해요
  if (hasOther(a) && cut("other", 1)) {
    const work = String(one(a, "other_work") ?? "").slice(0, OTHER_MAX);
    raw.push({ id: "other", label: work ? `기타 작업 (${work})` : "기타 작업", qty: 1, unitDays: null, isBase: false });
    reviewReasons.push(`목록에 없는 작업이에요. 범위와 금액을 정해 주세요${work ? `: ${work}` : ""}`);
  }

  // 금액 계산
  const lines: QuoteLine[] = raw.map((r) => {
    const days = r.unitDays === null ? null : r.unitDays * r.qty;
    return {
      id: r.id,
      label: r.label,
      qty: r.qty,
      days,
      amount: days === null ? null : days * dayRate,
      isBase: r.isBase,
    };
  });
  const totalDays = lines.reduce((s, l) => s + (l.days ?? 0), 0);
  const subtotal = totalDays * dayRate;

  // 급행 할증은 예전 견적에만 있어요. 새 견적에는 공수일(work_days)이 함께 저장돼서 구분할 수 있어요
  const earlyStart = isEarlyStart(a);
  const deadline = own || earlyStart ? undefined : one(a, "deadline");
  let rush: Quote["rush"] = null;
  if (deadline === "1w") {
    rush = { label: RUSH.rush_1w.label, amount: subtotal * RUSH.rush_1w.rate };
    reviewReasons.push("1주 안 마감은 일정 확인이 필요해요");
  } else if (deadline === "2w") {
    rush = { label: RUSH.rush_2w.label, amount: subtotal * RUSH.rush_2w.rate };
  }
  const rushRate = deadline === "1w" ? RUSH.rush_1w.rate : deadline === "2w" ? RUSH.rush_2w.rate : 0;
  const total = roundWon(subtotal * (1 + rushRate));

  const isApp = isAppRequest(a);
  if (isApp) reviewReasons.unshift("앱 의뢰예요. 범위를 확인하고 따로 견적을 보내 주세요");
  if (earlyStart) reviewReasons.push("이미 찬 기간에 시작을 원해요. 전화로 일정을 정해 주세요");
  if (total > AUTO_SEND_LIMIT) reviewReasons.push("금액이 커서 디자이너가 한 번 더 확인해요");
  if (a.brand_story_unclear === "yes") reviewReasons.push("브랜드 설명을 디자이너가 다시 여쭤볼 수 있어요");
  if (one(a, "company_size") === "unknown") reviewReasons.push("회사 규모를 디자이너가 확인해요");

  // 묻지 않았거나 의뢰서에 없어서 기본값으로 계산한 부분
  // 레퍼런스는 사진으로도 받고, 전화번호는 없어도 이메일로 연락할 수 있어서 넣지 않아요
  const skipped = skippedQuestions(a).filter((q) => !["references", "phone"].includes(q.id));
  if (skipped.length > 0) reviewReasons.push(`아직 정하지 않은 내용: ${skipped.map((q) => q.summaryLabel).join(", ")}`);

  // AI 적합성 검토에서 나온 확인할 점 (lib/ai-review.ts). 금액은 바꾸지 않아요
  reviewReasons.push(...many(a, "ai_review"));

  // 고객이 범위를 줄인 견적이면 무엇을 뺐는지 디자이너에게 알려요
  if (Object.keys(scope).length > 0) {
    const full = calculateQuote({ ...a, scope: undefined });
    const gone = full.lines.flatMap((l) => {
      const now = lines.find((x) => x.id === l.id)?.qty ?? 0;
      return now === l.qty ? [] : [now === 0 ? `${l.label} 뺌` : `${l.label} ${l.qty} → ${now}`];
    });
    if (gone.length > 0) reviewReasons.unshift(`고객이 범위를 줄인 견적이에요 (처음 ${formatWon(full.total)}): ${gone.join(", ")}`);
  }

  const budgetMax = BUDGET_MAX[one(a, "budget_range") ?? "모르겠어요"] ?? null;

  return {
    companySize,
    dayRate,
    lines,
    totalDays,
    subtotal,
    rush,
    earlyStart,
    earlySurcharge: earlyStart && !own,
    noPrice: isApp || totalDays === 0,
    total,
    includes,
    excludes: Array.from(new Set(excludes)),
    assumptions,
    reviewReasons,
    budgetMax,
    unlimitedRevisions: terms ? terms.revisions === 0 : !legacy,
    terms,
    standard: compareWithStandard(lines, dayRate),
  };
}
