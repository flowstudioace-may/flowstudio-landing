"use client";

import { useState, type ReactNode } from "react";

const TABS = [
  { id: "count", label: "건수로 고르기" },
  { id: "term", label: "기간으로 고르기" },
] as const;

/** 건수 요금제와 기간 요금제를 탭으로 바꿔 봐요. 왼쪽·오른쪽 화살표로도 옮겨요 */
export default function PlanTabs({ count, term }: { count: ReactNode; term: ReactNode }) {
  const [on, setOn] = useState<(typeof TABS)[number]["id"]>("count");
  const move = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const next = on === "count" ? "term" : "count";
    setOn(next);
    document.getElementById(`tab-${next}`)?.focus();
  };
  return (
    <>
      <div role="tablist" aria-label="요금제 종류" onKeyDown={move} className="mt-10 grid grid-cols-2 gap-1 rounded-full bg-tint p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={on === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={on === t.id ? 0 : -1}
            onClick={() => setOn(t.id)}
            className={`min-h-12 rounded-full px-3 font-semibold ${on === t.id ? "bg-accent-dark text-white" : "text-soft hover:text-foreground"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {TABS.map((t) => (
        <div key={t.id} id={`panel-${t.id}`} role="tabpanel" aria-labelledby={`tab-${t.id}`} hidden={on !== t.id}>
          {t.id === "count" ? count : term}
        </div>
      ))}
    </>
  );
}
