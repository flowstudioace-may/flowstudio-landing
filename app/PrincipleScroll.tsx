"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

// 스크롤할수록 문장이 바뀌는 Principle 섹션
// - 섹션이 화면에 붙어 있는 동안(sticky) 스크롤하면 문장이 하나씩 바뀌어요
// - 문장을 더하거나 바꾸려면 아래 목록만 고치면 돼요
const ITEMS: { label: string; line1: string; line2: ReactNode; body: string }[] = [
  {
    label: "Principle",
    line1: "복잡한 것들을 단순하게,",
    line2: "단순한 것들을 감각적으로.",
    body: "브랜드 이야기와 손님을 먼저 듣고, 꼭 필요한 것만 남겨요. 남은 것은 그 브랜드다운 감각으로 다듬어요.",
  },
  {
    label: "Dive in",
    line1: "비즈니스에 Dive in 해서,",
    line2: (
      <>
        <span className="font-script pr-[0.12em] pl-[0.04em] text-[1.3em] leading-none font-normal">Flow</span>를 만들어요.
      </>
    ),
    body: "사업을 깊이 들여다보고, 손님이 자연스럽게 흘러가는 길을 설계해요.",
  },
  {
    label: "Growth",
    line1: "구축에서 끝나지 않고,",
    line2: "비즈니스의 성장을 도와요.",
    body: "사이트를 만든 다음, 사업이 자라는 데 필요한 다음 단계까지 함께 봐요.",
  },
];

export default function PrincipleScroll() {
  const wrapRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = wrap.getBoundingClientRect();
      const total = r.height - innerHeight; // 붙어 있는 동안 스크롤할 수 있는 길이
      const progress = total > 0 ? Math.min(0.999, Math.max(0, -r.top / total)) : 0;
      setActive(Math.floor(progress * ITEMS.length));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={wrapRef} style={{ height: `${ITEMS.length * 90 + 10}svh` }} className="relative">
      <div className="sticky top-14 flex h-[calc(100svh-3.5rem)] flex-col items-center justify-center overflow-hidden px-4 text-center sm:px-6">
        {/* 번호 이름표: (01) ── PRINCIPLE */}
        <p className="inline-flex items-center gap-3 font-display text-[11px] tracking-[0.2em] text-white/55 uppercase">
          <span className="text-[#6b95ff] tabular-nums">({String(active + 1).padStart(2, "0")})</span>
          <span className="h-px w-8 bg-white/25" />
          <span key={active} className="principle-in">
            {ITEMS[active].label}
          </span>
        </p>

        {/* 문장: 바뀔 때 아래에서 올라오며 나타나요 */}
        <div className="relative mt-8 grid w-full max-w-4xl">
          {ITEMS.map((it, i) => (
            <div
              key={it.label}
              aria-hidden={i !== active}
              className={`col-start-1 row-start-1 transition duration-700 ease-out motion-reduce:transition-none ${
                i === active
                  ? "translate-y-0 opacity-100 blur-0"
                  : i < active
                    ? "-translate-y-10 opacity-0 blur-sm"
                    : "translate-y-10 opacity-0 blur-sm"
              }`}
            >
              <h2 className="text-[clamp(1.9rem,4.6vw,3.5rem)] font-semibold leading-[1.3] tracking-tight">
                {it.line1}
                <br />
                <span className="text-grad">{it.line2}</span>
              </h2>
              <p className="mx-auto mt-8 max-w-lg leading-relaxed text-soft">{it.body}</p>
            </div>
          ))}
        </div>

        {/* 진행 표시 */}
        <div className="mt-14 flex gap-2" aria-hidden>
          {ITEMS.map((it, i) => (
            <span
              key={it.label}
              className={`h-[3px] rounded-full transition-all duration-500 ${i === active ? "bg-gra-1 w-8" : "w-3 bg-white/20"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
