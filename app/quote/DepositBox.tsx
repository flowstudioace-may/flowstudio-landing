"use client";

import { useEffect, useState } from "react";
import { DEPOSIT_AMOUNT, type DepositTerms } from "@/lib/deposit";
import { isMobile } from "@/lib/phone";
import { formatWon } from "@/lib/pricing";

type PayAppSdk = {
  setDefault: (o: Record<string, string>) => PayAppSdk;
  call: (o: Record<string, string>) => void;
};
declare global {
  interface Window {
    PayApp?: PayAppSdk;
  }
}

/** 페이앱 로그인 아이디. 비밀이 아니고 결제창에 원래 보여요 (public/class/pay.js와 같은 값) */
const USERID = "flowstudioace";
const SDK = "https://lite.payapp.kr/public/api/v2/payapp-lite.js";

let sdk: Promise<void> | null = null;
/** 실패하면 비워 둬서 다음에 다시 시도해요 */
const loadSdk = () =>
  (sdk ??= new Promise<void>((ok, fail) => {
    const s = document.createElement("script");
    s.src = SDK;
    s.async = true;
    s.onload = () => (window.PayApp ? ok() : fail(new Error("PayApp")));
    s.onerror = () => fail(new Error("PayApp"));
    document.head.append(s);
  }).catch((e) => {
    sdk = null;
    throw e;
  }));

/**
 * [S8] 예약금 10만 원 → 전체 견적 5% 할인. 누르면 페이앱 결제창이 열려요.
 * 결제가 들어왔는지, 금액이 맞는지는 페이앱 판매자 앱에서 확인해요 (D24)
 */
export default function DepositBox({
  quoteId,
  clientName,
  terms,
}: {
  /** 견적이 저장돼야 번호가 생겨요. 저장 중이면 undefined */
  quoteId?: string;
  clientName: string;
  terms: DepositTerms;
}) {
  const [state, setState] = useState<"loading" | "ready" | "failed" | "opened">("loading");
  // 견적을 요청한 분과 결제하는 분이 다를 수 있어서 늘 새로 받아요. 적은 내용은 페이앱에만 넘기고 저장하지 않아요
  const [payer, setPayer] = useState({ name: "", phone: "" });
  const [error, setError] = useState<"name" | "phone" | null>(null);

  useEffect(() => {
    let alive = true;
    loadSdk().then(
      () => alive && setState("ready"),
      () => alive && setState("failed"),
    );
    return () => {
      alive = false;
    };
  }, []);

  // 팝업 차단을 피하려면 버튼을 누른 그 순간에 바로 창을 열어야 해요
  const pay = () => {
    if (!quoteId || !window.PayApp) return;
    const name = payer.name.trim();
    const wrong = !name ? "name" : !isMobile(payer.phone) ? "phone" : null;
    setError(wrong);
    if (wrong) return document.getElementById(`payer-${wrong}`)?.focus();
    window.PayApp.setDefault({ userid: USERID, shopname: "FLOW STUDIO" }).call({
      goodname: "FLOW STUDIO 작업 예약금",
      price: String(DEPOSIT_AMOUNT),
      // 틀린 번호를 넘기면 오류 40018이 나서 위에서 먼저 확인해요
      recvphone: payer.phone.replace(/\D/g, ""),
      redirectpay: "1", // 문자 없이 바로 결제 화면으로
      smsuse: "n",
      // 페이앱 결제 내역에서 어느 견적인지 찾을 수 있게 두 이름을 함께 남겨요
      var1: `${clientName.slice(0, 40)} (결제: ${name})`,
      var2: `견적 ${quoteId}`,
    });
    setState("opened");
  };

  return (
    <section aria-label="예약금 결제" className="no-print mt-5 rounded-2xl bg-accent/10 p-4 sm:p-5">
      <p className="text-base font-bold tracking-[-0.02em] break-keep">지금 예약금을 걸면 전체 금액 5% 할인</p>
      <p className="mt-0.5 text-xl font-bold tracking-[-0.02em]">
        {formatWon(terms.discountedTotal)}
        <span className="ml-2 text-xs font-normal whitespace-nowrap text-soft">{formatWon(terms.saved)} 할인</span>
      </p>
      <p className="mt-1 text-xs text-soft">
        예약금 {formatWon(DEPOSIT_AMOUNT)}은 총액에 포함돼요. 남은 금액은 {formatWon(terms.rest)}이에요.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <PayerField id="payer-name" label="결제하는 분 이름" value={payer.name} onChange={(name) => setPayer({ ...payer, name })} autoComplete="name" maxLength={40} error={error === "name" ? "결제하는 분 이름을 적어 주세요." : ""} />
        <PayerField id="payer-phone" label="결제하는 분 휴대폰" value={payer.phone} onChange={(phone) => setPayer({ ...payer, phone })} type="tel" autoComplete="tel" maxLength={20} placeholder="010-0000-0000" error={error === "phone" ? "휴대폰 번호를 확인해 주세요. 예: 010-1234-5678" : ""} />
      </div>
      {state === "failed" ? (
        <p role="alert" className="mt-4 text-sm font-semibold text-danger">
          결제창을 불러오지 못했어요. 새로고침하거나, 연락드릴 때 결제 링크를 받아 주세요.
        </p>
      ) : (
        <button
          onClick={pay}
          disabled={!quoteId || state === "loading"}
          className="mt-4 min-h-12 w-full rounded-full bg-accent-dark px-6 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {!quoteId
            ? "견적서를 저장하는 중이에요…"
            : state === "loading"
              ? "결제창을 준비하는 중이에요…"
              : `예약금 ${formatWon(DEPOSIT_AMOUNT)} 결제하기`}
        </button>
      )}
      {state === "opened" && (
        <p role="status" className="mt-3 text-sm font-semibold">
          새 창에서 결제를 마쳐 주세요. 결제가 확인되면 1영업일 안에 연락드려요. 이미 결제하셨다면 다시 누르지 않아도 돼요.
        </p>
      )}
      <p className="mt-3 text-xs text-soft">
        작업을 시작하기 전까지는 예약금을 전액 환불해 드려요. 디자이너가 검토한 뒤 작업 범위에 따라 총액이 바뀔 수 있어요.
      </p>
    </section>
  );
}

function PayerField({
  id,
  label,
  error,
  onChange,
  ...input
}: { id: string; label: string; error: string; onChange: (v: string) => void } & Omit<React.ComponentProps<"input">, "onChange">) {
  return (
    <div>
      <label htmlFor={id} className="text-xs text-soft">
        {label}
      </label>
      <input
        id={id}
        {...input}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-1 min-h-11 w-full rounded-xl border border-line bg-white px-3 text-base outline-none focus:border-accent"
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
