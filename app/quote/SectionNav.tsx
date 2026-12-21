"use client";

import { useEffect, useState } from "react";

/** 견적서 아래쪽(엄지가 닿는 곳)에 떠 있는 섹션 이동 메뉴. 접힌 칸은 펼치면서 이동해요 */
export default function SectionNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0].id);

  useEffect(() => {
    const onScroll = () => {
      // 화면 위에서 3분의 1 지점을 지난 마지막 섹션이 지금 보는 곳이에요
      const line = window.innerHeight / 3;
      const passed = items.filter((i) => (document.getElementById(i.id)?.getBoundingClientRect().top ?? Infinity) <= line);
      setActive((passed.at(-1) ?? items[0]).id);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const fold = el.querySelector("details");
    if (fold) fold.open = true;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  };

  return (
    <nav
      aria-label="견적서 섹션"
      className="no-print fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto flex w-[calc(100%-1.5rem)] max-w-md rounded-full border border-line bg-white p-1 shadow-[0_8px_30px_rgba(7,8,11,0.28)]"
    >
      {items.map((i) => (
        <button
          key={i.id}
          type="button"
          aria-current={active === i.id ? "true" : undefined}
          onClick={() => go(i.id)}
          className={`min-h-11 flex-1 rounded-full text-sm font-semibold transition ${
            active === i.id ? "bg-accent-dark text-white" : "text-soft hover:bg-tint"
          }`}
        >
          {i.label}
        </button>
      ))}
    </nav>
  );
}
