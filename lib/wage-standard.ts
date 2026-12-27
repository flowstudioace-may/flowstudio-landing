// KOSA 평균임금과 비교 (docs/decisions.md D34)
// 출처: 한국인공지능·소프트웨어산업협회(KOSA) 「2026년 적용 SW기술자 평균임금 공표」 ⑧ UI/UX디자이너 (통계승인 제375001호, 2025-12-19 공표)
//   2026-01-01 – 2026-12-31 적용. 새해에는 새 표로 바꿔 주세요.
// KOSA는 초급·중급 같은 등급 없이 직무별 평균만 공표해요.
// 1인 스튜디오라 회사 운영비(제경비)와 기술료는 더하지 않고, 인건비만 비교해요.

export const WAGE_SOURCE = {
  publisher: "한국인공지능·소프트웨어산업협회(KOSA)",
  title: "SW기술자 평균임금",
  appliesTo: "2026년 적용",
  job: "UI/UX디자이너",
  url: "https://www.sw.or.kr",
};

/** UI/UX디자이너 하루 평균임금 (원, VAT 별도) — 2026년 적용 */
export const DAY_WAGE = 251_671;

export const VAT_RATE = 0.1;

/** 일단가(VAT 포함)가 KOSA 평균 이상인지. 이상이면 견적서에 비교 대신 경력을 보여줘요 (D45) */
export const meetsWage = (dayRateVatIncluded: number) => Math.round(dayRateVatIncluded / (1 + VAT_RATE)) >= DAY_WAGE;

export type StandardComparison = {
  /** 비교한 작업 일수 (별도 확인 항목 제외) */
  days: number;
  /** KOSA 하루 평균임금 */
  dayWage: number;
  /** 내 일단가 (VAT 별도) */
  myDayRate: number;
  /** 같은 일수의 KOSA 인건비 (VAT 별도) */
  wageTotal: number;
  /** 같은 일수를 내 일단가로 계산한 금액 (VAT 별도) */
  myTotal: number;
  /** KOSA 인건비보다 몇 % 낮은지. 높으면 음수 */
  percentBelow: number;
};

/** 견적 항목들을 같은 일수의 KOSA 인건비와 비교해요. 별도 확인 항목(일수 없음)은 빠져요 */
export function compareWithStandard(lines: { days: number | null }[], dayRateVatIncluded: number): StandardComparison | null {
  const days = lines.reduce((s, l) => s + (l.days ?? 0), 0);
  if (days === 0) return null;
  const myDayRate = Math.round(dayRateVatIncluded / (1 + VAT_RATE));
  return {
    days,
    dayWage: DAY_WAGE,
    myDayRate,
    wageTotal: days * DAY_WAGE,
    myTotal: days * myDayRate,
    percentBelow: Math.round((1 - myDayRate / DAY_WAGE) * 100),
  };
}
