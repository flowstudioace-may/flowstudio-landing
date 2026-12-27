// 챗봇이 묻는 질문(슬롯) 목록
// 근거 문서: docs/05_pricing-and-slots.md, docs/06_chatbot-conversation.md
// 1차 버전은 AI 없이, 정해진 순서와 버튼으로 묻는다.

import type { Answers } from "./pricing";
import { BOOKED_UNTIL, formatDate } from "./schedule";
import { isFlatRate, termsOf } from "./studio";

export type Option = {
  value: string;
  label: string;
  /** 이 버튼을 누르면 설명만 보여주고 같은 질문을 다시 묻는다 */
  help?: string;
};

export type Question = {
  id: string;
  text: string;
  /** 의뢰서를 읽은 뒤 한꺼번에 물을 때 쓰는 짧은 말. 있는 질문만 이때 물어요. 나머지는 디자이너가 확인해요 */
  ask?: string;
  type: "single" | "multi" | "text" | "email" | "tel" | "date";
  options?: Option[];
  placeholder?: string;
  /** 입력칸 아래에 작게 보여줄 안내 */
  note?: string;
  /** 건너뛰기 버튼 문구 (있으면 선택 질문) */
  skipLabel?: string;
  /** 긴 글을 붙여넣을 수 있는 큰 칸으로 보여줘요 */
  multiline?: boolean;
  /** 최대 글자 수 */
  maxLength?: number;
  /** 사진과 PDF도 함께 받아요 */
  photos?: boolean;
  /** 금액이 크게 달라지지 않아서 먼저 묻지 않아요. 고객이 원하면 마지막 요약에서 적어요 */
  optional?: boolean;
  /** 이 조건일 때만 묻는다 */
  when?: (a: Answers) => boolean;
  /** 요약에 보여줄 이름 */
  summaryLabel: string;
};

const has = (a: Answers, key: string, value: string) => {
  const v = a[key];
  return Array.isArray(v) ? v.includes(value) : v === value;
};

/**
 * 이미 찬 기간에 시작하고 싶은지 (통화로 일정 확인).
 * 저장할 때 서버가 start_early를 적어 둬서, 나중에 마감 날짜를 바꿔도 예전 견적은 그대로예요.
 */
export const isEarlyStart = (a: Answers) =>
  a.start_early !== undefined ? a.start_early === "yes" : Boolean(a.start_date) && String(a.start_date) <= (termsOf(a)?.bookedUntil ?? BOOKED_UNTIL);

/** 앱 작업이 들어 있는지. 단가표에 앱이 없어서 금액을 보여주지 않고 따로 견적을 드려요 */
export const isAppRequest = (a: Answers) => has(a, "service_types", "app");

/** 고른 작업에 앱을 더해요. 다른 작업을 골랐는데 의뢰 글이 앱일 때 써요 */
export const withApp = (a: Answers): Answers =>
  isAppRequest(a) ? a : { ...a, service_types: ["app", ...[a.service_types ?? []].flat()] };

/** 목록에 없는 작업. 무엇인지는 other_work에 적어요. 단가표에 없어서 금액은 디자이너가 확인해요 */
export const OTHER = "etc";
export const OTHER_MAX = 200;
/** "기타"를 고를 수 있는 질문 */
export const OTHER_FROM = ["service_types", "brand_addons", "print_item"];
export const hasOther = (a: Answers) =>
  QUESTIONS.some((q) => OTHER_FROM.includes(q.id) && has(a, q.id, OTHER) && (!q.when || q.when(a)));

/** 의뢰 글에서 찾은, 목록에 없는 작업을 더해요 */
export function withOther(a: Answers, work: string): Answers {
  const before = String(a.other_work ?? "");
  const text = !before || before.includes(work) ? before || work : `${before}, ${work}`;
  const services = [a.service_types ?? []].flat();
  return { ...a, other_work: text.slice(0, OTHER_MAX), service_types: hasOther(a) ? services : [...services, OTHER] };
}

/** 붙여넣을 수 있는 의뢰서 길이 (글자 수) */
export const RFP_MAX = 10_000;

export const QUESTIONS: Question[] = [
  // ── 의뢰서가 있으면 한 번에 (lib/rfp.ts가 읽고 아래 답을 채워요)
  {
    id: "request_note",
    text: "준비된 의뢰서(RFP)가 있으면 그대로 붙여넣어 주세요. AI가 읽고 빠진 내용만 여쭤볼게요.",
    note: "연락처는 자동으로 가리고 OpenAI로 분석해요.",
    type: "text",
    multiline: true,
    maxLength: RFP_MAX,
    placeholder: "의뢰서, 과업지시서, 메일 내용을 그대로 붙여넣으세요.",
    skipLabel: "없어요, 질문에 답할게요",
    summaryLabel: "의뢰서",
  },

  // ── 기본 정보
  {
    id: "client_name",
    text: "성함이나 회사명을 알려주세요.",
    type: "text",
    placeholder: "예: 김민지 / 플로우카페",
    note: "이름과 연락처는 견적을 안내할 때만 써요.",
    summaryLabel: "이름·회사",
  },
  {
    id: "email",
    text: "견적서를 받으실 이메일은요?",
    type: "email",
    placeholder: "name@example.com",
    summaryLabel: "이메일",
  },
  {
    id: "phone",
    text: "연락받으실 전화번호도 알려주세요.",
    type: "tel",
    placeholder: "010-0000-0000",
    note: "번호는 견적과 일정을 안내할 때만 써요.",
    summaryLabel: "전화번호",
  },
  // 의뢰서에 없는 내용을 한 번에 말로 물어요. 물어볼 내용(rfp_asked)은 화면에서 목록으로 보여줘요
  {
    id: "rfp_more",
    text: "몇 가지만 더 알려주시면 견적이 정확해져요. 아는 것만 편하게 적어 주세요.",
    type: "text",
    multiline: true,
    maxLength: 1000,
    placeholder: "예: 한 달 안에 필요하고, 예산은 300만 원 정도예요.",
    skipLabel: "잘 모르겠어요, 넘어갈게요",
    when: (a) => Array.isArray(a.rfp_asked) && a.rfp_asked.length > 0,
    summaryLabel: "추가 답변",
  },
  {
    id: "company_size",
    // 규모와 상관없이 단가가 같은 디자이너의 고객에게는 묻지 않아요
    when: (a) => !isFlatRate(termsOf(a)),
    text: "회사 규모가 어떻게 되세요?",
    ask: "회사 규모 (1인·중소기업인지, 중견·대기업인지)",
    type: "single",
    options: [
      { value: "small", label: "1인·중소기업" },
      { value: "large", label: "중견·대기업" },
      { value: "unknown", label: "잘 모르겠어요" },
    ],
    summaryLabel: "회사 규모",
  },
  {
    id: "service_types",
    text: "어떤 작업이 필요하세요? 여러 개 골라도 돼요.",
    ask: "필요한 작업 (브랜딩, 웹사이트, 앱, 상세페이지, 인쇄물 등)",
    type: "multi",
    options: [
      { value: "branding", label: "브랜딩 (로고·BI)" },
      { value: "web", label: "웹사이트" },
      { value: "app", label: "앱" },
      { value: "detail", label: "상세페이지" },
      { value: "print", label: "인쇄·패키지" },
      { value: OTHER, label: "기타" },
    ],
    summaryLabel: "작업",
  },

  // ── 브랜딩
  {
    id: "brand_scope",
    text: "로고만 필요하세요, 아니면 컬러·폰트까지 정리된 브랜드 세트가 필요하세요?",
    ask: "로고만 필요한지, 색과 서체까지 필요한지",
    type: "single",
    when: (a) => has(a, "service_types", "branding"),
    options: [
      { value: "logo", label: "로고만" },
      { value: "bi", label: "브랜드 세트" },
      {
        value: "help",
        label: "차이가 뭐예요?",
        help: "로고만은 마크 하나예요. 브랜드 세트는 간판, 컵, SNS 어디에 써도 같은 느낌이 나도록 색과 글꼴 규칙까지 만들어요. 여러 곳에 쓰실 거라면 브랜드 세트를 추천해요.",
      },
    ],
    summaryLabel: "브랜딩 범위",
  },
  {
    id: "brand_addons",
    text: "함께 필요한 게 있나요?",
    type: "multi",
    when: (a) => has(a, "service_types", "branding"),
    options: [
      { value: "card", label: "명함" },
      { value: "mascot", label: "마스코트" },
      { value: "sns", label: "SNS 템플릿" },
      { value: "guide", label: "가이드북" },
      { value: "stationery", label: "서식류" },
      { value: "naming", label: "네이밍" },
      { value: OTHER, label: "기타" },
      { value: "none", label: "없어요" },
    ],
    summaryLabel: "브랜딩 추가 항목",
  },
  {
    id: "brand_stage",
    optional: true,
    text: "새 브랜드인가요, 기존 브랜드를 바꾸는 건가요?",
    type: "single",
    when: (a) => has(a, "service_types", "branding"),
    options: [
      { value: "new", label: "새 브랜드" },
      { value: "renewal", label: "기존 브랜드 리뉴얼" },
    ],
    summaryLabel: "브랜드 단계",
  },
  {
    id: "brand_story",
    optional: true,
    text: "브랜드를 한 문장으로 소개해 주세요.",
    type: "text",
    placeholder: "예: 직장인을 위한 조용한 동네 스페셜티 카페",
    when: (a) => has(a, "service_types", "branding"),
    summaryLabel: "브랜드 소개",
  },
  {
    id: "brand_concepts",
    optional: true,
    text: "시안은 기본 2안이에요. 더 보고 싶으세요?",
    type: "single",
    when: (a) => has(a, "service_types", "branding"),
    options: [
      { value: "2", label: "2안이면 충분해요" },
      { value: "3", label: "3안" },
      { value: "4", label: "4안" },
    ],
    summaryLabel: "시안 수",
  },

  // ── 웹
  {
    id: "web_type",
    text: "한 페이지면 충분할까요, 여러 페이지가 필요할까요?",
    ask: "사이트가 한 페이지인지, 여러 페이지인지",
    type: "single",
    when: (a) => has(a, "service_types", "web"),
    options: [
      { value: "landing", label: "한 페이지" },
      { value: "site", label: "여러 페이지" },
      {
        value: "help",
        label: "잘 모르겠어요",
        help: "문의를 받는 게 가장 큰 목적이라면 한 페이지로 충분한 경우가 많아요. 회사 소개, 서비스, 포트폴리오를 따로 보여줘야 하면 여러 페이지가 좋아요.",
      },
    ],
    summaryLabel: "사이트 형태",
  },
  {
    id: "web_pages_extra",
    text: "기본은 메인과 서브페이지 3개예요. 서브페이지가 더 필요하세요?",
    ask: "서브페이지 수 (기본은 3개예요)",
    type: "single",
    when: (a) => has(a, "service_types", "web") && a.web_type === "site",
    options: [
      { value: "0", label: "3개면 충분해요" },
      { value: "1", label: "4개" },
      { value: "2", label: "5개" },
      { value: "3", label: "6개" },
    ],
    summaryLabel: "추가 서브페이지",
  },
  {
    id: "web_build",
    text: "디자인만 필요하세요, 실제 사이트 제작까지 필요하세요?",
    ask: "디자인만 필요한지, 사이트 제작까지 필요한지",
    type: "single",
    when: (a) => has(a, "service_types", "web"),
    options: [
      { value: "design", label: "디자인만" },
      { value: "code", label: "코딩까지" },
      { value: "nocode", label: "노코드 (Framer·아임웹 등)" },
      {
        value: "help",
        label: "잘 모르겠어요",
        help: "글이나 사진을 직접 자주 바꾸실 거라면 노코드를 추천해요. 개발팀이 있다면 디자인만 맡기셔도 돼요.",
      },
    ],
    summaryLabel: "제작 방식",
  },
  {
    id: "web_features",
    optional: true,
    text: "로그인, 결제, 게시판 같은 기능이 필요한가요?",
    type: "multi",
    when: (a) => has(a, "service_types", "web"),
    options: [
      { value: "login", label: "로그인" },
      { value: "payment", label: "결제" },
      { value: "board", label: "게시판" },
      { value: "none", label: "필요 없어요" },
    ],
    summaryLabel: "기능",
  },
  {
    id: "web_content",
    optional: true,
    text: "사이트에 들어갈 글과 사진은 준비되어 있나요?",
    type: "single",
    when: (a) => has(a, "service_types", "web"),
    options: [
      { value: "ready", label: "준비됐어요" },
      { value: "partial", label: "일부만 있어요" },
      { value: "none", label: "아직 없어요" },
    ],
    summaryLabel: "글·사진",
  },
  {
    id: "web_lang",
    optional: true,
    text: "사이트를 몇 개 언어로 만들까요?",
    type: "single",
    when: (a) => has(a, "service_types", "web"),
    options: [
      { value: "1", label: "한국어만" },
      { value: "2", label: "2개 언어" },
      { value: "3", label: "3개 언어" },
    ],
    summaryLabel: "언어 수",
  },

  // ── 상세페이지
  {
    id: "detail_count",
    text: "상세페이지가 필요한 상품은 몇 개인가요?",
    ask: "상세페이지를 만들 상품 수",
    type: "single",
    when: (a) => has(a, "service_types", "detail"),
    options: [
      { value: "1", label: "1개" },
      { value: "2", label: "2개" },
      { value: "3", label: "3개" },
    ],
    summaryLabel: "상품 수",
  },
  {
    id: "detail_platform",
    optional: true,
    text: "어디에 올리시나요?",
    type: "multi",
    when: (a) => has(a, "service_types", "detail"),
    options: [
      { value: "smartstore", label: "스마트스토어" },
      { value: "coupang", label: "쿠팡" },
      { value: "own", label: "자사몰" },
      { value: "etc", label: "기타" },
    ],
    summaryLabel: "판매처",
  },
  {
    id: "detail_plan",
    text: "상품 설명 원고가 없으면 구성안과 카피 초안을 함께 만들어 드려요. 포함할까요?",
    ask: "상품 설명 원고가 있는지",
    type: "single",
    when: (a) => has(a, "service_types", "detail"),
    options: [
      { value: "yes", label: "포함할게요" },
      { value: "no", label: "원고는 제가 쓸게요" },
    ],
    summaryLabel: "기획",
  },
  {
    id: "detail_photos",
    optional: true,
    text: "제품 사진은 있나요?",
    type: "single",
    when: (a) => has(a, "service_types", "detail"),
    options: [
      { value: "have", label: "있어요" },
      { value: "retouch", label: "있는데 누끼가 필요해요" },
      { value: "none", label: "없어요" },
    ],
    summaryLabel: "제품 사진",
  },
  {
    id: "detail_banner",
    optional: true,
    text: "썸네일이나 배너도 필요하세요?",
    type: "single",
    when: (a) => has(a, "service_types", "detail"),
    options: [
      { value: "yes", label: "필요해요" },
      { value: "no", label: "괜찮아요" },
    ],
    summaryLabel: "썸네일·배너",
  },

  // ── 인쇄·패키지
  {
    id: "print_item",
    text: "어떤 인쇄물인가요?",
    ask: "어떤 인쇄물인지 (명함, 리플렛, 포스터 등)",
    type: "multi",
    when: (a) => has(a, "service_types", "print"),
    options: [
      { value: "card", label: "명함" },
      { value: "leaflet", label: "리플렛·전단" },
      { value: "brochure", label: "브로슈어" },
      { value: "poster", label: "포스터" },
      { value: "box", label: "패키지 박스" },
      { value: "label", label: "라벨·스티커" },
      { value: OTHER, label: "기타" },
    ],
    summaryLabel: "인쇄물",
  },
  {
    id: "print_pages",
    text: "브로슈어는 몇 페이지 정도예요?",
    ask: "브로슈어 페이지 수",
    type: "single",
    when: (a) => has(a, "service_types", "print") && has(a, "print_item", "brochure"),
    options: [
      { value: "8", label: "8p" },
      { value: "12", label: "12p" },
      { value: "16", label: "16p" },
    ],
    summaryLabel: "브로슈어 페이지",
  },
  {
    id: "pkg_sku",
    text: "패키지 디자인은 몇 종인가요? (인쇄 수량이 아니에요)",
    ask: "패키지 디자인 종류 수",
    type: "single",
    when: (a) => has(a, "service_types", "print") && has(a, "print_item", "box"),
    options: [
      { value: "1", label: "1종" },
      { value: "2", label: "2종" },
      { value: "3", label: "3종" },
    ],
    summaryLabel: "패키지 종류",
  },
  {
    id: "print_supervise",
    optional: true,
    text: "인쇄 감리가 필요하세요?",
    type: "single",
    when: (a) => has(a, "service_types", "print"),
    options: [
      { value: "yes", label: "필요해요" },
      { value: "no", label: "괜찮아요" },
      {
        value: "help",
        label: "감리가 뭐예요?",
        help: "인쇄소에서 색이 화면과 맞게 나오는지 디자이너가 직접 확인하는 일이에요. 색이 중요한 패키지나 브로슈어라면 추천해요.",
      },
    ],
    summaryLabel: "인쇄 감리",
  },

  // ── 목록에 없는 작업
  {
    id: "other_work",
    text: "기타로 고르신 건 어떤 작업인가요?",
    type: "text",
    maxLength: OTHER_MAX,
    placeholder: "예: 유튜브 썸네일, 메뉴판",
    when: hasOther,
    summaryLabel: "기타 작업",
  },

  // ── 공통 마무리 (매니저 질문)
  {
    id: "start_date",
    text: "언제 시작하면 좋으세요?",
    type: "date",
    skipLabel: "상담하고 정할게요",
    summaryLabel: "시작 희망일",
  },
  {
    id: "deadline",
    text: "작업을 시작하면 언제까지 필요하세요?",
    ask: "언제까지 필요한지",
    type: "single",
    options: [
      { value: "2w", label: "2주 안" },
      { value: "1m", label: "한 달 안" },
      { value: "flex", label: "여유 있어요" },
    ],
    summaryLabel: "일정",
  },
  {
    id: "budget_range",
    optional: true,
    text: "생각하시는 예산 범위가 있나요?",
    type: "single",
    options: [
      { value: "50만 원 미만", label: "50만 원 미만" },
      { value: "50–150만 원", label: "50–150만 원" },
      { value: "150–300만 원", label: "150–300만 원" },
      { value: "300–700만 원", label: "300–700만 원" },
      { value: "700만 원 이상", label: "700만 원 이상" },
      { value: "모르겠어요", label: "모르겠어요" },
    ],
    summaryLabel: "예산",
  },
  {
    id: "references",
    optional: true,
    text: "마음에 드는 레퍼런스가 있나요? 사진이나 PDF를 올리거나 링크를 붙여 주세요.",
    type: "text",
    photos: true,
    note: "5개까지 올릴 수 있고, 디자이너만 봐요.",
    placeholder: "링크나 설명",
    skipLabel: "없어요",
    summaryLabel: "레퍼런스",
  },
];

/** 지금 답변 기준으로 물어야 하는 질문만 */
export const activeQuestions = (a: Answers) => QUESTIONS.filter((q) => !q.when || q.when(a));

/** 의뢰서에서 읽은, 버튼에 없는 개수 */
function countLabel(id: string, v: string) {
  if (id === "web_pages_extra") return `${3 + Number(v)}개`;
  if (id === "detail_count") return `${v}개`;
  if (id === "print_pages") return `${v}p`;
  if (id === "pkg_sku") return `${v}종`;
  if (id === "deadline" && v === "1w") return "1주 안"; // 2026-12-21 이전 견적
  return v;
}

/** 디자이너의 링크(/s/주소)로 온 고객에게는 이것도 먼저 묻지 않아요. 이메일로 연락하고 상담하며 정할 수 있어요 (D45) */
const LINK_OPTIONAL = ["phone", "start_date"];

/** 먼저 묻지 않았거나(optional), 의뢰서에도 추가 답변에도 없는 질문. 나중에 답했거나 필요 없어진 건 빼요 */
export const skippedQuestions = (a: Answers) =>
  activeQuestions(a).filter((q) => !(q.id in a) && (q.optional || (termsOf(a) !== null && LINK_OPTIONAL.includes(q.id)) || (Array.isArray(a.rfp_missing) && a.rfp_missing.includes(q.id))));

/** 답을 사람이 읽는 말로 */
export function answerLabel(q: Question, value: string | string[] | undefined): string {
  if (value === undefined || value === "") return q.skipLabel ?? "—";
  const values = Array.isArray(value) ? value : [value];
  if (q.multiline) {
    const flat = values.join(" ").replace(/\s+/g, " ").trim();
    return flat.length > 80 ? `${flat.slice(0, 80)}… (${flat.length.toLocaleString("ko-KR")}자)` : flat;
  }
  if (q.type === "date") return formatDate(values[0]);
  if (!q.options) return values.join(", ");
  return values.map((v) => q.options!.find((o) => o.value === v)?.label ?? countLabel(q.id, v)).join(", ");
}
