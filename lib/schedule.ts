// 프로젝트 시작일 규칙

/**
 * 이 날까지는 프로젝트가 다 차 있어요 (YYYY-MM-DD). 일정이 바뀌면 여기만 고쳐요.
 * 이 날이나 그 전에 시작하면 할증이 붙어요. 금액은 견적서에 넣지 않고, 통화한 뒤 정해요.
 */
export const BOOKED_UNTIL = "2027-01-31";
/** 시작일은 이만큼 앞까지 고를 수 있어요 (일) [가정] */
const MAX_AHEAD = 365;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** 날짜에 며칠을 더해요 */
export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 한국 시간으로 오늘 */
export const todayKst = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });

/** 고를 수 있는 날짜. open은 바로 고르는 구간, early는 할증이 붙는 구간 (마감이 지났으면 없음) */
export function startRange(today = todayKst()) {
  const tomorrow = addDays(today, 1);
  const max = addDays(today, MAX_AHEAD);
  const afterBooked = addDays(BOOKED_UNTIL, 1);
  return tomorrow > BOOKED_UNTIL
    ? { open: { min: tomorrow, max }, early: null }
    : { open: { min: afterBooked, max }, early: { min: tomorrow, max: BOOKED_UNTIL } };
}

/** 진짜 있는 날짜이고, 내일부터 고를 수 있는 기간 안인지 */
export function isStartDate(v: string, today = todayKst()) {
  if (!DATE_RE.test(v) || Number.isNaN(Date.parse(v)) || addDays(v, 0) !== v) return false;
  return v > today && v <= addDays(today, MAX_AHEAD);
}

/** "2027년 2월 1일 (월)" */
export function formatDate(v: string) {
  if (!DATE_RE.test(v)) return v;
  const [y, m, d] = v.split("-").map(Number);
  const weekday = "일월화수목금토"[new Date(`${v}T00:00:00Z`).getUTCDay()];
  return `${y}년 ${m}월 ${d}일 (${weekday})`;
}

/** "1월 31일" */
export const bookedUntilLabel = () => {
  const [, m, d] = BOOKED_UNTIL.split("-").map(Number);
  return `${m}월 ${d}일`;
};
