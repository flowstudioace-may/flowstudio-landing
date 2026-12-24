"use client";

import { useEffect, useRef } from "react";

// 첫 화면 배경: 숫자로 그린 파동
// - 바둑판처럼 놓인 작은 점 위로, 파동이 지나가는 자리에만 숫자가 떠올라요
// - 숫자는 계속 바뀌어서 전자적인 느낌을 줘요. 파동 꼭대기는 파랗게 빛나요
// - mode="ring": 가운데에서 동그랗게 퍼져 나가요 / mode="line": 옆으로 흐르는 선형 파도
// - 마우스가 지나가면 숫자들이 옆으로 밀렸다가 물결처럼 출렁이며 돌아와요
// - '동작 줄이기' 설정이면 멈춘 한 장면만 그려요
const CELL = 15; // 칸 크기(px). 가로·세로가 같아야 동그라미가 동그랗게 보여요
const PUSH_R = 170; // 마우스가 미는 범위(px)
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
    let last = 0;
    let visible = true;
    let cols = 0;
    let rows = 0;
    // 칸마다 밀린 거리와 속도 [x, y, x속도, y속도]
    let push = new Float32Array(0);
    const mouse = { x: 0, y: 0, vx: 0, vy: 0, on: false };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      cols = Math.ceil(w / CELL) + 1;
      rows = Math.ceil(h / CELL) + 1;
      push = new Float32Array(cols * rows * 4);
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

      const offX = (w - (cols - 1) * CELL) / 2;
      const tick = Math.floor(t * 10); // 숫자가 바뀌는 박자
      // 화면 주사율(60Hz, 144Hz)이 달라도 같은 빠르기로 움직이게 맞춰요
      const step = Math.min(3, last ? (now - last) / 16.7 : 1);
      last = now;
      const damp = Math.pow(0.9, step);
      const speed = Math.min(40, Math.hypot(mouse.vx, mouse.vy));

      for (let j = 0; j < rows; j++) {
        const gy = j * CELL;
        for (let i = 0; i < cols; i++) {
          const gx = offX + i * CELL;
          const [wave, env] = field(gx, gy, t);

          // 마우스 가까이 있는 칸은 바깥쪽과 마우스가 가는 쪽으로 밀려요
          const n = (j * cols + i) * 4;
          if (mouse.on) {
            const dx = gx - mouse.x;
            const dy = gy - mouse.y;
            const d = Math.hypot(dx, dy);
            if (d < PUSH_R) {
              const f = (1 - d / PUSH_R) ** 2 * step;
              const out = (1.6 + speed * 0.06) / (d || 1);
              push[n + 2] += (dx * out + mouse.vx * 0.07) * f;
              push[n + 3] += (dy * out + mouse.vy * 0.07) * f;
            }
          }
          // 용수철처럼 제자리로 돌아와요
          push[n + 2] = (push[n + 2] - push[n] * 0.035 * step) * damp;
          push[n + 3] = (push[n + 3] - push[n + 1] * 0.035 * step) * damp;
          push[n] += push[n + 2] * step;
          push[n + 1] += push[n + 3] * step;
          const x = gx + push[n];
          const y = gy + push[n + 1];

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
      mouse.vx *= Math.pow(0.8, step);
      mouse.vy *= Math.pow(0.8, step);
      if (!reduce && visible) raf = requestAnimationFrame(draw);
      else raf = 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !visible) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (mouse.on) {
        mouse.vx = Math.max(-40, Math.min(40, mouse.vx * 0.5 + (x - mouse.x) * 0.5));
        mouse.vy = Math.max(-40, Math.min(40, mouse.vy * 0.5 + (y - mouse.y) * 0.5));
      }
      mouse.x = x;
      mouse.y = y;
      mouse.on = true;
    };
    const onLeave = () => (mouse.on = false);
    if (!reduce) {
      addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("mouseleave", onLeave);
    }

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
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      io.disconnect();
      ro.disconnect();
    };
  }, [mode]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none h-full w-full ${className}`} />;
}
