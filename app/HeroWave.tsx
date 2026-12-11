"use client";

import { useEffect, useRef } from "react";

// 첫 화면 배경: 작은 글자들이 모여 물결처럼 출렁여요
// - 물결 꼭대기에서는 F·L·O·W 글자가 파랗게 떠올라요
// - 마우스 근처에서는 물결이 동그랗게 퍼져요
// - '동작 줄이기' 설정이면 멈춘 한 장면만 그려요
const GLYPHS = [" ", "·", "·", "-", "~", "~", "≈", "≈"];
const WORD = "FLOW";

export default function HeroWave({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    const mouse = { x: -9999, y: -9999, power: 0 };
    const CW = 13; // 글자 칸 가로
    const CH = 17; // 글자 칸 세로

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      if (reduce) draw(0);
    };

    const draw = (now: number) => {
      const t = now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.font = `11px ui-monospace, "SF Mono", Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      mouse.power += ((mouse.x > -999 ? 1 : 0) - mouse.power) * 0.05;

      const cols = Math.ceil(w / CW) + 1;
      const rows = Math.ceil(h / CH) + 1;
      for (let j = 0; j < rows; j++) {
        const y = j * CH;
        // 위·아래 가장자리로 갈수록 흐리게 (아래 큰 로고 글자가 잘 보이도록)
        const fy = y / h;
        const fade = Math.min(1, fy * 4) * Math.min(1, (1 - fy) * 2.2);
        if (fade <= 0.01) continue;
        for (let i = 0; i < cols; i++) {
          const x = i * CW;
          let v =
            Math.sin(x * 0.011 + t * 0.55 + j * 0.05) * 0.5 +
            Math.sin(x * 0.026 - t * 0.85 + j * 0.17) * 0.3 +
            Math.sin(j * 0.33 + t * 0.4) * 0.2;
          // 마우스 물결
          const d = Math.hypot(x - mouse.x, y - mouse.y);
          const near = Math.exp(-d / 150) * mouse.power;
          v += near * Math.sin(d * 0.07 - t * 5) * 0.9;
          const n = Math.max(0, Math.min(0.999, (v + 1) / 2));

          let ch = GLYPHS[Math.floor(n * GLYPHS.length)];
          let crest = false;
          if (n > 0.86) {
            ch = WORD[(i + j * 3) % 4];
            crest = true;
          }
          if (ch === " ") continue;
          ctx.globalAlpha = Math.min(1, (0.03 + n * n * n * 0.75 + near * 0.55) * fade);
          ctx.fillStyle = crest ? "#6b95ff" : "#ffffff";
          ctx.fillText(ch, x, y);
        }
      }
      ctx.globalAlpha = 1;
      if (!reduce && visible) raf = requestAnimationFrame(draw);
      else raf = 0;
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      mouse.x = inside ? e.clientX - r.left : -9999;
      mouse.y = inside ? e.clientY - r.top : -9999;
    };

    // 화면 밖으로 스크롤되면 그리기를 쉬어요
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf && !reduce) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    addEventListener("pointermove", onMove, { passive: true });
    if (!reduce) raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none h-full w-full ${className}`} />;
}
