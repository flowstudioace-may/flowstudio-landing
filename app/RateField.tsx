"use client";

import { useId, useState } from "react";
import { DAY_WAGE, VAT_RATE, meetsWage } from "@/lib/wage-standard";
import { RATE_ERROR, isRate, manToWon } from "@/lib/studio";

/** 비교 기준에 부가세를 더한 금액. "27만 7천 원"처럼 천 원 단위까지 */
const WAGE_WITH_VAT = `${(Math.round((DAY_WAGE * (1 + VAT_RATE)) / 1000) / 10).toLocaleString("ko-KR")}만 원`;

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
          placeholder="예: 20"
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
        {wrong ? wrong : value.trim() ? `= ${won.toLocaleString("ko-KR")}원${meetsWage(won) ? `. 업계 평균 인건비(KOSA, 부가세 포함 약 ${WAGE_WITH_VAT}) 이상이에요. 견적서에는 평균과의 비교 대신 내 경력을 보여줘요.` : ""}` : (note ?? "20만 원이면 20이라고 적어요.")}
      </span>
    </label>
  );
}
