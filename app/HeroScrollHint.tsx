"use client";

import { useEffect, useRef } from "react";

// 첫 화면에 마우스를 올리면 커서 옆에 "SCROLL DOWN" 글씨가 따라다녀요
// - 링크·버튼 위에서는 잠깐 숨어요
// - 마우스가 없는 기기(휴대폰)에서는 나오지 않아요
export default function HeroScrollHint() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const hero = el?.parentElement;
    if (!el || !hero || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let show = false;
    let opacity = 0;
    let raf = 0;

    const tick = () => {
      pos.x += (target.x - pos.x) * 0.2;
      pos.y += (target.y - pos.y) * 0.2;
      opacity += ((show ? 1 : 0) - opacity) * 0.15;
      el.style.transform = `translate3d(${pos.x + 30}px, ${pos.y + 4}px, 0)`;
      el.style.opacity = opacity.toFixed(3);
      raf = opacity > 0.001 || show ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      target.x = e.clientX - r.left;
      target.y = e.clientY - r.top;
      if (!show && opacity < 0.01) {
        pos.x = target.x;
        pos.y = target.y;
      }
      show = !(e.target as Element).closest("a, button");
      start();
    };
    const onLeave = () => {
      show = false;
      start();
    };

    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-10 font-display text-[10px] font-semibold tracking-[0.3em] whitespace-nowrap text-white/80 opacity-0"
    >
      SCROLL DOWN ↓
    </span>
  );
}
