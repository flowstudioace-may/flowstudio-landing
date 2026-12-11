"use client";

import { useEffect, useRef } from "react";

// 첫 화면 배경: 숫자로 그린 파동
// - 바둑판처럼 놓인 작은 점 위로, 파동이 지나가는 자리에만 숫자가 떠올라요
// - 숫자는 계속 바뀌어서 전자적인 느낌을 줘요. 파동 꼭대기는 파랗게 빛나요
// - mode="ring": 가운데에서 동그랗게 퍼져 나가요 / mode="line": 옆으로 흐르는 선형 파도
// - '동작 줄이기' 설정이면 멈춘 한 장면만 그려요
const CELL = 15; // 칸 크기(px). 가로·세로가 같아야 동그라미가 동그랗게 보여요
const DIGITS = "0123456789";

// 칸마다 정해진 무작위 값 (같은 칸은 항상 같은 값)
const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

type Mode = "ring" | "line";

export default function HeroWave({ className = "", mode = "ring" }: { className?: string; mode?: Mode }) {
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

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      if (reduce) draw(2400);
    };

    // 칸 위치(x, y)에서 파동 높이(-1~1)와 세기(0~1)
    const field = (x: number, y: number, t: number): [number, number] => {
      if (mode === "line") {
        // 가로로 긴 물결 몇 줄이 오른쪽으로 흘러가요
        const yy = y - h * 0.42;
        const bend = Math.sin(x * 0.006 - t * 0.9) * 38;
        const wave = Math.sin((yy - bend) * 0.06);
        const env = Math.max(0, 1 - Math.abs(yy) / (h * 0.42));
        return [wave, env];
      }
      const d = Math.hypot(x - w / 2, y - h * 0.42);
      const env = Math.max(0, 1 - d / (Math.hypot(w, h) * 0.55));
      return [Math.sin(d * 0.05 - t * 2.2), env];
    };

    const draw = (now: number) => {
      const t = now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.font = `10px ui-monospace, "SF Mono", Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const cols = Math.ceil(w / CELL) + 1;
      const rows = Math.ceil(h / CELL) + 1;
      const offX = (w - (cols - 1) * CELL) / 2;
      const tick = Math.floor(t * 10); // 숫자가 바뀌는 박자

      for (let j = 0; j < rows; j++) {
        const y = j * CELL;
        for (let i = 0; i < cols; i++) {
          const x = offX + i * CELL;
          const [wave, env] = field(x, y, t);

          if (wave > 0.62 && env > 0) {
            const k = (wave - 0.62) / 0.38; // 파동 가장자리 0 → 꼭대기 1
            const fast = hash(i, j) > 0.5 ? 1 : 0.5; // 칸마다 바뀌는 속도가 달라요
            const ch = DIGITS[Math.floor(hash(i + Math.floor(tick * fast), j) * 10)];
            ctx.globalAlpha = Math.min(1, (0.15 + k * 0.75) * env);
            ctx.fillStyle = k > 0.82 ? "#6b95ff" : "#ffffff";
            ctx.fillText(ch, x, y);
          } else {
            // 바탕 점: 기하학적인 격자
            ctx.globalAlpha = 0.07 + env * 0.06;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
          }
        }
      }
      ctx.globalAlpha = 1;
      if (!reduce && visible) raf = requestAnimationFrame(draw);
      else raf = 0;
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
    if (!reduce) raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [mode]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none h-full w-full ${className}`} />;
}
