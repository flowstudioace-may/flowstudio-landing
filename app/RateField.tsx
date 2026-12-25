"use client";

import { useId, useState } from "react";
import { RATE_ERROR, isRate, manToWon } from "@/lib/studio";

/** 하루 단가를 만 원 단위로 적는 칸. 아래에 원 단위 금액을 바로 보여줘요 */
export default function RateField({ name, label, note, required, defaultValue = "", background = "bg-raised", error, onValue }: { name: string; label: string; note?: string; required?: boolean; defaultValue?: string; background?: string; error?: string; onValue?: (value: string) => void }) {
  const [value, setValue] = useState(defaultValue);
  const won = manToWon(value);
  const wrong = value.trim() !== "" && !isRate(won) ? RATE_ERROR : error;
  const noteId = useId();

  return (
    <label className="block">
      <span className="font-semibold">{label}</span>
      <span className={`mt-1.5 flex items-center rounded-xl border focus-within:border-accent ${wrong ? "border-danger" : "border-line"} ${background}`}>
        <input
          name={name}
          aria-invalid={Boolean(wrong)}
          aria-describedby={noteId}
          required={required}
          inputMode="decimal"
          autoComplete="off"
          maxLength={12}
          placeholder="예: 30"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            onValue?.(e.target.value);
          }}
          className="min-h-12 min-w-0 flex-1 bg-transparent pl-4 text-base tabular-nums outline-none"
        />
        <span className="shrink-0 px-4 text-soft">만 원</span>
      </span>
      <span id={noteId} className={`mt-1.5 block text-sm ${wrong ? "font-medium text-danger" : "text-soft"}`}>
        {wrong ? wrong : value.trim() ? `= ${won.toLocaleString("ko-KR")}원` : (note ?? "30만 원이면 30이라고 적어요.")}
      </span>
    </label>
  );
}
