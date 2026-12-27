/**
 * 홍보 링크 꼬리표(UTM). 어디서 온 사람인지 가입과 견적에 함께 남겨요 (docs/decisions.md D48)
 * 예: /beta?utm_source=instagram&utm_medium=profile&utm_campaign=beta
 */
export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;

/** 마이페이지에서 복사하는 홍보 링크 */
export const PROMO_LINKS = [
  { label: "인스타그램 프로필", source: "instagram", medium: "profile" },
  { label: "인스타그램 스토리", source: "instagram", medium: "story" },
  { label: "스레드", source: "threads", medium: "post" },
  { label: "링크드인", source: "linkedin", medium: "post" },
  { label: "카카오톡", source: "kakao", medium: "message" },
  { label: "네이버 블로그", source: "naver_blog", medium: "post" },
  { label: "허들링 클럽", source: "huddling", medium: "post" },
] as const;
/** 홍보 링크로 보여줄 페이지. campaign은 어느 페이지로 보냈는지, content는 그 안의 글이나 작업이에요 */
export type Landing = { path: string; campaign: string; content?: string; label: string };
export const LANDINGS: Landing[] = [
  { path: "/", campaign: "home", label: "홈" },
  { path: "/portfolio", campaign: "portfolio", label: "포트폴리오" },
  { path: "/blog", campaign: "blog", label: "블로그" },
  { path: "/quote", campaign: "quote", label: "견적 받기" },
  { path: "/beta", campaign: "beta", label: "FAIRQUOTE 소개" },
  { path: "/contract", campaign: "contract", label: "계약서 양식" },
  { path: "/class", campaign: "class", label: "초기창업 AX클래스" },
  { path: "/class/designer", campaign: "oneday", label: "포트폴리오 웹 원데이클래스" },
];
export const promoPath = (p: { source: string; medium: string }, to: Landing) =>
  `${to.path}?utm_source=${p.source}&utm_medium=${p.medium}&utm_campaign=${to.campaign}${to.content ? `&utm_content=${to.content}` : ""}`;

const clean = (v: unknown) => (typeof v === "string" ? v.replace(/[^\p{L}\p{N}_.-]/gu, "").slice(0, 40) : "");

/** 주소 뒤의 꼬리표를 "instagram/profile/beta" 한 줄로 바꿔요. utm_source가 없으면 빈 글자 */
export function readUtm(search: string) {
  const q = new URLSearchParams(search);
  const parts = UTM_KEYS.map((k) => clean(q.get(k)));
  return parts[0] ? parts.join("/").replace(/\/+$/, "") : "";
}

/** 브라우저가 보낸 값을 서버에서 한 번 더 다듬어요 */
export const cleanUtm = (v: unknown) => {
  const parts = typeof v === "string" ? v.split("/").slice(0, UTM_KEYS.length).map(clean) : [];
  return parts[0] ? parts.join("/").replace(/\/+$/, "") : "";
};

/** 마이페이지에 보여줄 이름 */
export function utmLabel(utm: string) {
  const [source, medium] = utm.split("/");
  return PROMO_LINKS.find((p) => p.source === source && p.medium === medium)?.label ?? [source, medium].filter(Boolean).join(" ");
}

/** 어느 페이지로 보낸 링크인지. 직접 만든 링크면 적힌 그대로 보여줘요 */
export function landingLabel(utm: string, landings: Landing[]) {
  const [, , campaign, content] = utm.split("/");
  return landings.find((l) => l.campaign === campaign && clean(l.content) === (content ?? ""))?.label ?? ([campaign, content].filter(Boolean).join(" ") || "이름 없는 링크");
}

const KEY = "flow-utm";
const KEEP = 30 * 24 * 60 * 60 * 1000;

/** 마지막으로 누른 홍보 링크를 이 브라우저에 30일 동안 기억해요 */
export function rememberUtm(search: string) {
  const utm = readUtm(search);
  try {
    if (utm) localStorage.setItem(KEY, JSON.stringify({ utm, at: Date.now() }));
    else if (!savedUtm()) localStorage.removeItem(KEY);
  } catch {
    // 저장을 막아 둔 브라우저에서는 남기지 않아요
  }
}
export function savedUtm() {
  try {
    const { utm, at } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return Date.now() - at < KEEP ? cleanUtm(utm) : "";
  } catch {
    return "";
  }
}
