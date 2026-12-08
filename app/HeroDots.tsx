"use client";

import { useEffect, useRef } from "react";

// 히어로 배경 효과 (클래스 페이지 히어로와 같은 효과)
// - 점 격자가 가운데에서 바깥으로 물결처럼 반짝여요
// - 마우스를 올리면 파란 빛과 점들이 커서를 부드럽게 따라와요
// 부모 요소(<section className="relative isolate ...">) 안에 넣어 주세요.
export default function HeroDots() {
  const cvRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cv = cvRef.current;
    const glow = glowRef.current;
    const hero = cv?.parentElement;
    const ctx = cv?.getContext("2d");
    if (!cv || !glow || !hero || !ctx) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, mx = -999, my = -999, gx = -999, gy = -999;
    let inside = false, vis = true, raf = 0;

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      if (!inside) {
        inside = true;
        gx = mx;
        gy = my;
        glow.style.opacity = "1";
      }
    };
    const onLeave = () => {
      inside = false;
      glow.style.opacity = "0";
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      if (inside) {
        const k = reduce ? 1 : 0.12;
        gx += (mx - gx) * k;
        gy += (my - gy) * k;
        glow.style.setProperty("--gx", gx + "px");
        glow.style.setProperty("--gy", gy + "px");
      }
      const fade = inside ? 1 : 0;
      const step = 28, cx = W / 2, cy = H * 0.55;
      for (let y = step / 2; y < H; y += step)
        for (let x = step / 2; x < W; x += step) {
          const dist = Math.hypot(x - cx, y - cy);
          const wave = reduce ? 0 : Math.max(0, Math.sin(dist / 60 - t / 900)) ** 6 * 0.18;
          const md = Math.hypot(x - gx, y - gy);
          const m = md < 180 ? (1 - md / 180) ** 1.5 * 0.55 * fade : 0;
          ctx.fillStyle = `rgba(255,255,255,${Math.min(0.1 + wave + m, 0.8)})`;
          const s = 2 + m * 1.6;
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
    };

    const loop = (t: number) => {
      if (vis) draw(t);
      if (!reduce) raf = requestAnimationFrame(loop);
    };

    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    const io = new IntersectionObserver(([e]) => (vis = e.isIntersecting));
    io.observe(cv);
    const ro = new ResizeObserver(() => {
      size();
      draw(0);
    });
    ro.observe(cv);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <>
      <div
        ref={glowRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(420px circle at var(--gx, 50%) var(--gy, 55%), rgba(47,107,255,.2), rgba(47,107,255,.06) 45%, transparent 70%)",
        }}
      />
      <canvas ref={cvRef} aria-hidden className="absolute inset-0 -z-10 h-full w-full" />
      {/* 가장자리를 어둡게 눌러서 글자에 시선이 모이게 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "radial-gradient(75% 70% at 50% 52%, transparent 55%, rgba(7,8,11,.9))" }}
      />
    </>
  );
}
