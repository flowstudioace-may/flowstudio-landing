"use client";

import { useEffect, useRef } from "react";

// 마우스 커서 물결 효과
// - 마우스를 움직이면 지나간 자리에 작은 물결이 퍼져요
// - 클릭하면 큰 물결이 한 번 퍼져요
// - 마우스가 없는 기기(휴대폰)와 '동작 줄이기' 설정에서는 꺼져요
type Ring = { x: number; y: number; born: number; life: number; maxR: number; alpha: number; width: number };

export default function CursorRipple() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    if (!fine || reduce || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rings: Ring[] = [];
    let last = { x: -999, y: -999 };
    let raf = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
    };
    resize();

    // 밝은 화면(견적)에서는 진한 파랑, 어두운 화면에서는 밝은 파랑
    const color = () => (document.querySelector(".dark-page") ? "107,149,255" : "47,107,255");

    const add = (r: Omit<Ring, "born">) => {
      rings.push({ ...r, born: performance.now() });
      if (rings.length > 40) rings.shift();
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      if (dist < 48) return; // 일정 거리마다 하나씩
      last = { x: e.clientX, y: e.clientY };
      add({ x: e.clientX, y: e.clientY, life: 1100, maxR: 34, alpha: 0.35, width: 1.2 });
    };
    const onDown = (e: PointerEvent) => {
      add({ x: e.clientX, y: e.clientY, life: 1000, maxR: 90, alpha: 0.6, width: 1.6 });
      add({ x: e.clientX, y: e.clientY, life: 1400, maxR: 150, alpha: 0.3, width: 1 });
    };

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const c = color();
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        const t = (now - r.born) / r.life;
        if (t >= 1) {
          rings.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - t, 3); // 빠르게 퍼지다 천천히 멈춰요
        ctx.beginPath();
        ctx.arc(r.x, r.y, 4 + ease * r.maxR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${c},${r.alpha * (1 - t)})`;
        ctx.lineWidth = r.width;
        ctx.stroke();
      }
      raf = rings.length ? requestAnimationFrame(draw) : 0;
    };

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    addEventListener("resize", resize);
    return () => {
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="no-print pointer-events-none fixed inset-0 z-50 h-screen w-screen"
    />
  );
}
