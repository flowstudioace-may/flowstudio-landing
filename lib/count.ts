import { savedUtm } from "./utm";

/**
 * 방문과 단계별 횟수 세기 (docs/decisions.md D51). 누가 왔는지는 보내지 않고, 단계와 페이지, 홍보 링크만 보내요.
 * 클래스 페이지는 HTML 파일이라 같은 일을 하는 public/class/count.js를 써요. 여기를 고치면 그 파일도 같이 고쳐 주세요.
 */
export const STEPS = ["visit", "view", "quote_start", "quote_done", "join_done", "class_start", "class_done", "contract_pdf"] as const;
export type Step = (typeof STEPS)[number];

/** 세는 페이지. 다른 디자이너의 견적 페이지(/s/), 견적서(/q/), 로그인, 마이페이지는 세지 않아요 */
export const isCounted = (path: string) =>
  ["/", "/portfolio", "/blog", "/quote", "/beta", "/join", "/contract"].includes(path) || /^\/(portfolio|blog)\/[a-z0-9_-]+$/.test(path);

/** 운영자의 브라우저에 남기는 표시. 내가 연 것은 세지 않아요 */
export const NO_COUNT_KEY = "flow-no-count";
const COUNTED_KEY = "flow-counted";
/** 저장을 막아 둔 브라우저에서도 화면을 새로 열기 전에는 두 번 세지 않아요 */
const sent = new Set<string>();

/** 같은 브라우저에서 같은 단계는 하루에 한 번만 세요 */
export function count(step: Step, page = "") {
  if (navigator.webdriver || location.hostname === "localhost") return;
  const source = savedUtm();
  const day = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  const key = [step, page, source].join("|");
  if (sent.has(day + key)) return;
  sent.add(day + key);
  try {
    if (localStorage.getItem(NO_COUNT_KEY)) return;
    const old = JSON.parse(localStorage.getItem(COUNTED_KEY) ?? "{}");
    const keys: string[] = old.day === day && Array.isArray(old.keys) ? old.keys : [];
    if (keys.includes(key)) return;
    localStorage.setItem(COUNTED_KEY, JSON.stringify({ day, keys: [...keys, key] }));
  } catch {
    // 기억하지 못해도 이번 한 번은 세요
  }
  // 화면을 옮겨도 끊기지 않게 보내요. 못 보내도 화면에는 영향이 없어요
  navigator.sendBeacon?.("/api/count", JSON.stringify({ step, page, source }));
}
