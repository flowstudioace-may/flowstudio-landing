// FAIRQUOTE 요금제 [출시 예정, 가격은 가정] (docs/decisions.md D54). 화면의 할인율은 여기 숫자로 계산해요.

export type Plan = { id: "free" | "basic" | "pro"; name: string; desc: string; price: number; quotes: number; signs: number; brand: boolean };

export const FREE: Plan = { id: "free", name: "무료", desc: "먼저 써보고 싶을 때", price: 0, quotes: 2, signs: 1, brand: false };
export const BASIC: Plan = { id: "basic", name: "베이직", desc: "한 달에 몇 건씩 일할 때", price: 9900, quotes: 10, signs: 5, brand: true };
export const PRO: Plan = { id: "pro", name: "프로", desc: "견적 문의가 자주 올 때", price: 19900, quotes: 50, signs: 20, brand: true };
export const PLANS = [FREE, BASIC, PRO];

/** 프로의 견적 건수를 베이직 단가로 산다면 */
export const PRO_AT_BASIC = (PRO.quotes / BASIC.quotes) * BASIC.price;

/** 기간제: 견적과 전자서명 건수 제한이 없어요. 길게 결제할수록 많이 싸요 */
export const TERMS = [
  { months: 1, price: 39900 },
  { months: 6, price: 167400 },
  { months: 12, price: 239000 },
];
export const TERM_MONTHLY = TERMS[0].price;

// 비교 가격: 타 업체 공식 요금표 (2027-01-02 확인, VAT 포함). 출처 주소는 운영자가 따로 보관해요
export const CHECKED = "2027년 1월 2일";
export const COMPARE = [
  { plan: BASIC, rivalPrice: 14900, rivalSigns: 5, rivalSeats: 1 },
  { plan: PRO, rivalPrice: 55000, rivalSigns: 20, rivalSeats: 3 },
];
/** 기간제 비교. 타 업체에 6개월 상품은 없어서 월 결제 6번으로 계산해요 */
export const TERM_COMPARE = [
  { months: 1, rivalPrice: 55000, rivalNote: "월 20건, 사용자 3명" },
  { months: 6, rivalPrice: 55000 * 6, rivalNote: "월 결제 6번, 월 20건, 사용자 3명" },
  { months: 12, rivalPrice: 382800, rivalNote: "연 결제, 연 240건, 사용자 3명" },
];

export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
/** 몇 % 싼지. 부풀리지 않게 버려요 */
export const off = (now: number, before: number) => Math.floor((1 - now / before) * 100);
