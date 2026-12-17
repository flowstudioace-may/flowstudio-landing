"use client";

import { useState } from "react";
import { DEPOSIT_AMOUNT, depositOrderId, type DepositTerms } from "@/lib/deposit";
import { formatWon } from "@/lib/pricing";
import type { TossPublic } from "@/lib/toss";

/** [S8] 예약금 10만 원 → 전체 견적 5% 할인. 누르면 토스 결제창이 열려요. */
export default function DepositBox({
  quoteId,
  terms,
  toss,
  initialError = "",
}: {
  /** 견적이 저장돼야 번호가 생겨요. 저장 중이면 undefined */
  quoteId?: string;
  terms: DepositTerms;
  toss: TossPublic;
  initialError?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);

  const pay = async () => {
    if (!quoteId || busy) return;
    setBusy(true);
    setError("");
    try {
      const { loadTossPayments, ANONYMOUS } = await import("@tosspayments/tosspayments-sdk");
      const tossPayments = await loadTossPayments(toss.clientKey);
      const here = `${window.location.origin}/q/${quoteId}`;
      await tossPayments.payment({ customerKey: ANONYMOUS }).requestPayment({
        method: "CARD", // 카드·간편결제
        amount: { currency: "KRW", value: DEPOSIT_AMOUNT },
        orderId: depositOrderId(quoteId),
        orderName: "FLOW STUDIO 작업 예약금",
        successUrl: `${here}/deposit`,
        failUrl: `${here}?pay=fail`,
      });
    } catch (e) {
      const code = (e as { code?: string })?.code ?? "";
      setError(
        /CANCEL/.test(code)
          ? "결제를 취소했어요. 돈은 나가지 않았어요."
          : "결제창을 열지 못했어요. 잠시 뒤 다시 시도해 주세요.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="예약금 결제" className="no-print mt-6 rounded-2xl bg-accent/10 p-5">
      <p className="text-lg font-bold">
        지금 예약금을 걸면 5% 할인, <span className="whitespace-nowrap">{formatWon(terms.discountedTotal)}</span>
      </p>
      <p className="mt-1 text-sm text-soft">
        {formatWon(terms.saved)}을 아껴요. 예약금은 총액에 포함되고, 남은 금액은 {formatWon(terms.rest)}이에요.
      </p>
      <button
        onClick={pay}
        disabled={!quoteId || busy}
        className="mt-4 min-h-12 w-full rounded-full bg-accent-dark px-6 text-base font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
      >
        {busy ? "결제창을 여는 중이에요…" : !quoteId ? "견적서를 저장하는 중이에요…" : `예약금 ${formatWon(DEPOSIT_AMOUNT)} 결제하기`}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm font-semibold text-danger">
          {error}
        </p>
      )}
      <p className="mt-3 text-sm text-soft">
        디자이너가 검토한 뒤 작업 범위에 따라 금액이 환급되거나 추가될 수 있어요.
        {toss.isTest && <strong className="text-foreground"> 지금은 테스트 결제라 실제 돈은 나가지 않아요.</strong>}
      </p>
    </section>
  );
}
