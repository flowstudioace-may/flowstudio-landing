// 예약금 규칙 [S8]. 화면과 서버가 같은 규칙을 써요.
import { VALID_DAYS, type Quote } from "./pricing";

/** 예약금 (원) */
export const DEPOSIT_AMOUNT = 100_000;
/** 예약금을 걸면 전체 견적에서 빼 주는 비율 */
export const DEPOSIT_DISCOUNT_RATE = 0.05;

export type DepositTerms = {
  /** 할인된 총액 */
  discountedTotal: number;
  /** 할인 금액 */
  saved: number;
  /** 예약금을 빼고 남은 금액 */
  rest: number;
};

/** 총액이 예약금보다 작으면(계산할 항목이 없는 견적 등) 예약금을 받지 않아요. */
export function depositTerms(total: number): DepositTerms | null {
  const saved = Math.round(total * DEPOSIT_DISCOUNT_RATE);
  const discountedTotal = total - saved;
  if (discountedTotal <= DEPOSIT_AMOUNT) return null;
  return { discountedTotal, saved, rest: discountedTotal - DEPOSIT_AMOUNT };
}

/** 통화한 뒤 할증을 정하는 견적은 금액이 아직 확정되지 않아서 예약금을 받지 않아요 */
export const quoteDepositTerms = (q: Quote) => (q.earlyStart ? null : depositTerms(q.total));

/** [가정] 예약금 할인은 견적 유효기간 안에만 받을 수 있어요 */
export function isQuoteExpired(issuedAt: string, now = Date.now()) {
  return now > new Date(issuedAt).getTime() + VALID_DAYS * 24 * 60 * 60 * 1000;
}

/** 견적 1건 = 주문번호 1개. 같은 견적에 예약금이 두 번 결제되지 않아요. */
export const depositOrderId = (quoteId: string) => `deposit-${quoteId.toLowerCase()}`;
