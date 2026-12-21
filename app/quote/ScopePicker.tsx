"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { calculateQuote, formatDays, formatWon, roundWon, scopeStep, withScope, type Answers } from "@/lib/pricing";
import { rescopeQuote } from "./actions";

/** 항목을 하나씩 빼거나 수량을 줄여 보는 칸. 금액은 바로 바뀌고, 마음에 들면 그 범위로 새 견적을 받아요 */
export default function ScopePicker({
  answers,
  quoteId,
  base,
  expired = false,
}: {
  /** 계산에 필요한 답만 (lib/pricing.ts priceAnswers) */
  answers: Answers;
  /** 저장된 견적 번호. 저장 중이면 undefined */
  quoteId?: string;
  /** 견적서 주소의 앞부분 */
  base: string;
  expired?: boolean;
}) {
  const router = useRouter();
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const full = calculateQuote(answers);
  const now = calculateQuote(withScope(answers, picked));
  const lineOf = (id: string) => now.lines.find((l) => l.id === id);
  const changed = full.lines.some((l) => lineOf(l.id)?.qty !== l.qty);
  const empty = now.totalDays === 0;
  const over = full.budgetMax === null ? null : now.total - full.budgetMax;

  const change = (id: string, qty: number) => {
    setError("");
    setPicked((prev) => ({ ...prev, [id]: qty }));
  };
  const apply = () =>
    start(async () => {
      if (!quoteId) return;
      const result = await rescopeQuote(quoteId, picked).catch(() => null);
      if (result?.ok) router.push(`${base}${result.id}`);
      else setError(result?.message ?? "새 견적을 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.");
    });

  return (
    <div>
      <p className="text-soft">필요 없는 항목은 체크를 풀고, 수량은 줄여 보세요. 금액이 바로 바뀌어요.</p>
      <ul className="mt-2 divide-y divide-line">
        {full.lines.map((l) => {
          const line = lineOf(l.id);
          const qty = line?.qty ?? 0;
          const step = scopeStep(l.id);
          // 직접 빼지 않았는데 빠졌으면, 기본 작업과 함께 빠진 항목이에요
          const forced = !line && picked[l.id] !== 0;
          return (
            <li key={l.id} className="py-1">
              <div className="flex items-center gap-3">
                <label className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={qty > 0}
                    disabled={forced}
                    onChange={() => change(l.id, qty > 0 ? 0 : l.qty)}
                    className="size-5 shrink-0 accent-accent-dark"
                  />
                  <span className={qty > 0 ? "font-medium" : "text-soft"}>{l.label}</span>
                </label>
                <span className={`shrink-0 text-right tabular-nums ${qty > 0 ? "font-medium" : "text-soft"}`}>
                  {forced ? "함께 빠져요" : !line ? "뺐어요" : line.amount === null ? "별도 확인" : formatWon(roundWon(line.amount))}
                </span>
              </div>
              {qty > 0 && l.qty > 1 && (
                <div className="mb-2 ml-8 flex items-center gap-1">
                  <StepButton label={`${l.label} 줄이기`} disabled={qty <= step} onClick={() => change(l.id, qty - step)}>
                    −
                  </StepButton>
                  <span aria-live="polite" className="min-w-16 text-center tabular-nums">
                    {qty} / {l.qty}
                  </span>
                  <StepButton
                    label={`${l.label} 늘리기`}
                    disabled={qty >= l.qty}
                    onClick={() => change(l.id, Math.min(l.qty, qty + step))}
                  >
                    +
                  </StepButton>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-3 rounded-2xl bg-tint p-4">
        <p className="flex flex-wrap items-baseline justify-between gap-x-3" aria-live="polite">
          <span className="font-semibold">이 범위로 하면 · {formatDays(now.totalDays)}</span>
          <span className="text-xl font-bold tracking-[-0.02em] tabular-nums">{formatWon(now.total)}</span>
        </p>
        <p className="mt-1 text-xs text-soft">
          {now.total < full.total ? `지금 견적보다 ${formatWon(full.total - now.total)} 줄어요.` : "아직 줄어든 금액이 없어요."}
          {over !== null && !empty && (over > 0 ? ` 말씀하신 예산보다 ${formatWon(over)} 높아요.` : " 말씀하신 예산 안이에요.")}
        </p>
        <div className="no-print mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={apply}
            disabled={!quoteId || expired || !changed || empty || pending}
            className="min-h-11 flex-1 rounded-full bg-accent-dark px-5 font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
          >
            {pending ? "새 견적을 만드는 중이에요…" : "이 범위로 새 견적 받기"}
          </button>
          {changed && (
            <button
              type="button"
              onClick={() => setPicked({})}
              disabled={pending}
              className="min-h-11 px-3 text-soft underline underline-offset-4"
            >
              되돌리기
            </button>
          )}
        </div>
        {(empty || expired || error) && (
          <p role="alert" className="mt-2 text-xs font-semibold text-danger">
            {error || (expired ? "유효기간이 지난 견적이에요. 새 견적을 받아 주세요." : "금액이 있는 항목을 하나는 남겨 주세요.")}
          </p>
        )}
      </div>
      <p className="mt-2 text-xs text-soft">기본 작업을 빼면 거기에 딸린 항목도 함께 빠져요. 지금 견적은 그대로 남아 있어요.</p>
    </div>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full border border-line text-lg hover:bg-tint disabled:opacity-35"
    >
      {children}
    </button>
  );
}
