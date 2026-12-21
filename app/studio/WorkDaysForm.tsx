"use client";

import { useActionState, useState } from "react";
import { WORK_GROUPS, formatWon, isWorkDay, type WorkDays } from "@/lib/pricing";
import { saveWorkDays, type DaysState } from "./actions";

/** 작업별 공수일 고치기. 금액은 공수일 × 하루 단가로 바로 보여줘요 */
export default function WorkDaysForm({ days, rates }: { days: WorkDays; rates: { small: number; large: number } }) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(days).map(([id, v]) => [id, String(v)])),
  );
  const [state, submit, pending] = useActionState<DaysState>(() => saveWorkDays(values), { ok: false, message: "" });
  const [edited, setEdited] = useState(false);
  const wrong = Object.values(values).some((v) => !isWorkDay(v));

  return (
    <form
      action={() => {
        setEdited(false);
        submit();
      }}
    >
      <p className="mb-4 text-soft">
        저장하면 새 견적부터 적용돼요. 이미 보낸 견적 금액은 바뀌지 않아요. 네이밍, 기능 개발, 제품 촬영은 직접 확인하는 작업이라 여기에 없어요.
      </p>
      <div className="space-y-4">
        {WORK_GROUPS.map((g) => (
          <section key={g.title} className="rounded-2xl border border-line bg-raised p-5 sm:p-6">
            <h2 className="mb-2 text-xl font-bold">{g.title}</h2>
            <ul className="divide-y divide-line">
              {g.items.map(({ id, label, per, percent }) => {
                const v = values[id];
                const ok = isWorkDay(v);
                return (
                  <li key={id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
                    <label htmlFor={`day-${id}`} className="min-w-0 basis-full sm:flex-1 sm:basis-0">
                      {label}
                      {per && <span className="ml-1 text-sm whitespace-nowrap text-soft">({per})</span>}
                    </label>
                    <span className="flex items-center gap-2">
                      <input
                        id={`day-${id}`}
                        inputMode="decimal"
                        value={v}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, [id]: e.target.value }));
                          setEdited(true);
                        }}
                        aria-invalid={!ok}
                        className={`min-h-11 w-20 rounded-xl border bg-background px-3 text-right text-base font-semibold tabular-nums ${ok ? "border-line" : "border-danger"}`}
                      />
                      <span className="w-5">{percent ? "%" : "일"}</span>
                    </span>
                    <span className="text-right text-sm text-soft tabular-nums sm:w-56">
                      {!ok
                        ? "100 이하 숫자, 소수는 한 자리까지 적어 주세요"
                        : percent
                          ? "웹 디자인 공수일 기준"
                          : `${formatWon(Math.round(Number(v) * rates.small))} / ${formatWon(Math.round(Number(v) * rates.large))}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-3 text-sm text-soft">
        금액은 1인·중소기업({formatWon(rates.small)}) / 중견·대기업({formatWon(rates.large)}) 하루 단가로 계산했어요. VAT 포함이에요.
      </p>
      <div className="sticky bottom-0 mt-4 flex flex-wrap items-center justify-end gap-4 border-t border-line bg-background py-4">
        <p role="status" className={state.ok || edited ? "text-soft" : "text-danger"}>
          {pending ? "" : edited ? "아직 저장하지 않은 내용이 있어요." : state.message}
        </p>
        <button
          disabled={pending || wrong}
          className="min-h-12 rounded-full bg-accent-dark px-6 font-semibold text-white hover:bg-accent disabled:bg-tint disabled:text-soft"
        >
          {pending ? "저장 중…" : "공수일 저장"}
        </button>
      </div>
    </form>
  );
}
