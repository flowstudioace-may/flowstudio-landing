"use client";

import { useState } from "react";
import { addDays, bookedUntilLabel, formatDate, startRange } from "@/lib/schedule";

const WEEKDAYS = [..."일월화수목금토"];
const pad = (n: number) => String(n).padStart(2, "0");

/** "2027-02"에 몇 달을 더해요 */
function addMonths(month: string, n: number) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}

/** 그 달의 날짜들과, 1일 앞에 비워 둘 칸 수 */
function monthDays(month: string) {
  const [y, m] = month.split("-").map(Number);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return {
    title: `${y}년 ${m}월`,
    blanks: new Date(Date.UTC(y, m - 1, 1)).getUTCDay(),
    days: Array.from({ length: count }, (_, i) => `${month}-${pad(i + 1)}`),
  };
}

/** 시작일 달력. 이미 찬 날은 눌러지지 않고, "예약이 찬 날에 시작하고 싶어요"를 고른 고객에게만 열어요 */
export default function StartDatePicker({
  initial = "",
  skipLabel,
  designer,
  bookedUntil,
  onAnswer,
}: {
  /** 전에 고른 날 */
  initial?: string;
  skipLabel?: string;
  designer: string;
  /** 이 날까지 예약이 찼어요. 없으면 FLOW STUDIO 값 */
  bookedUntil?: string;
  onAnswer: (v: string) => void;
}) {
  const [range] = useState(() => startRange(bookedUntil));
  const [early, setEarly] = useState(Boolean(initial && range.early && initial <= range.early.max));
  const [date, setDate] = useState(initial);
  const [month, setMonth] = useState((initial || range.open.min).slice(0, 7));

  const first = range.early?.min ?? range.open.min; // 내일
  const min = early ? first : range.open.min;
  const { max } = range.open;
  const isBooked = (d: string) => Boolean(range.early) && d >= first && d <= range.early!.max;
  const booked = range.early ? bookedUntilLabel(range.early.max) : "";
  const { title, blanks, days } = monthDays(month);

  const toggleEarly = () => {
    setEarly(!early);
    setDate("");
    setMonth((early ? range.open.min : first).slice(0, 7));
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="w-full max-w-md rounded-2xl bg-tint p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <MonthButton label="이전 달" disabled={month <= first.slice(0, 7)} onClick={() => setMonth(addMonths(month, -1))}>
            <path d="m15 6-6 6 6 6" />
          </MonthButton>
          <p aria-live="polite" className="text-base font-bold">
            {title}
          </p>
          <MonthButton label="다음 달" disabled={month >= max.slice(0, 7)} onClick={() => setMonth(addMonths(month, 1))}>
            <path d="m9 6 6 6-6 6" />
          </MonthButton>
        </div>

        <div aria-hidden className="mt-2 grid grid-cols-7 text-center text-xs text-soft">
          {WEEKDAYS.map((w) => (
            <span key={w} className="py-2">
              {w}
            </span>
          ))}
        </div>
        <div role="group" aria-label={title} className="grid grid-cols-7 justify-items-center gap-y-1">
          {days.map((d, i) => {
            const disabled = d < min || d > max;
            const picked = d === date;
            const full = isBooked(d);
            return (
              <button
                key={d}
                type="button"
                disabled={disabled}
                aria-pressed={picked}
                aria-label={`${formatDate(d)}${full ? (disabled ? ", 마감" : ", 일정 확인 필요") : ""}`}
                onClick={() => setDate(d)}
                style={i === 0 ? { gridColumnStart: blanks + 1 } : undefined}
                className={`grid size-10 place-items-center rounded-full text-base transition sm:size-11 ${
                  picked
                    ? "bg-accent font-bold text-white"
                    : disabled
                      ? `cursor-not-allowed text-foreground/35 ${full ? "line-through" : ""}`
                      : "font-medium hover:bg-raised"
                }`}
              >
                {Number(d.slice(8))}
              </button>
            );
          })}
        </div>

        {range.early && (
          <div className="mt-4 border-t border-line pt-4">
            <p className="text-sm text-soft">
              {booked}까지는 예약이 다 찼어요. {formatDate(addDays(range.early.max, 1))}부터 고를 수 있어요.
            </p>
            <label
              className={`mt-3 flex cursor-pointer items-start gap-3 rounded-xl p-4 transition ${
                early ? "bg-raised ring-2 ring-[var(--ring,#6b95ff)]" : "bg-raised hover:brightness-110"
              }`}
            >
              <input type="checkbox" checked={early} onChange={toggleEarly} className="mt-0.5 size-5 shrink-0 accent-accent" />
              <span>
                <span className="block text-base font-semibold">예약이 찬 날에 시작하고 싶어요</span>
                <span className="mt-1 block text-sm text-soft">
                  가능한지 {designer} 디자이너와 통화한 뒤 확정해요.
                </span>
              </span>
            </label>
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={!date}
        onClick={() => onAnswer(date)}
        className="min-h-12 rounded-full bg-accent px-6 text-base font-semibold text-white disabled:bg-tint disabled:text-soft"
      >
        {date ? `${formatDate(date)}로 할게요` : "날짜를 골라 주세요"}
      </button>
      {skipLabel && (
        <button
          type="button"
          onClick={() => onAnswer("")}
          className="min-h-11 px-2 text-sm text-soft underline underline-offset-4 hover:text-foreground"
        >
          {skipLabel}
        </button>
      )}
    </div>
  );
}

function MonthButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full hover:bg-raised disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}
