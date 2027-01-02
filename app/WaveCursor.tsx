"use client";

import { useEffect, useRef } from "react";

// 작은 그라데이션 점 커서 (색은 globals.css의 --GRA_1, 제목 글자와 같아요)
// - 마우스 위치에 딱 붙어 다녀요
// - 링크·버튼 위에서는 속이 빈 동그라미로 바뀌어요
// - data-cursor-img="그림 주소"를 적어 둔 곳 위에서는 점이 그 그림으로 바뀌어요 (포트폴리오 캐릭터)
// - 클릭하면 물결이 바깥으로 퍼져요
// - 글자 입력 칸 위에서는 원래 커서(깜빡이는 막대)로 돌아가요
// - 마우스가 없는 기기(휴대폰)와 '동작 줄이기' 설정에서는 원래 커서를 써요
type Ring = { x: number; y: number; born: number; life: number; maxR: number; alpha: number; width: number };

export default function WaveCursor() {
  const boxRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = boxRef.current;
    const dot = dotRef.current;
    const img = imgRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!fine || reduce || !box || !dot || !img || !canvas || !ctx) return;

    const root = document.documentElement;
    root.classList.add("wave-cursor");
    let x = -100;
    let y = -100;
    let src = "";
    let raf = 0;
    let dpr = 1;
    const rings: Ring[] = [];

    const paint = () => {
      const ready = !!src && img.complete && img.naturalWidth > 0;
      img.dataset.on = String(ready);
      if (ready) dot.dataset.state = "hidden";
    };
    const show = (el: Element | null) => {
      const typing = !!el?.closest("input, textarea, select, [contenteditable='true']");
      src = el?.closest<HTMLElement>("[data-cursor-img]")?.dataset.cursorImg ?? "";
      box.style.opacity = typing ? "0" : "1";
      dot.dataset.state = el?.closest("a, button, [role='button'], label, summary") ? "ring" : "dot";
      if (src && img.getAttribute("src") !== src) img.src = src;
      paint();
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      box.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      show(e.target as Element | null);
    };
    // 마우스를 멈춘 채 스크롤해도 아래에 있는 것에 맞춰 바뀌어요
    const onScroll = () => {
      if (x >= 0) show(document.elementFromPoint(x, y));
    };
    const onLeave = () => {
      x = -100;
      box.style.opacity = "0";
    };

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
    };
    resize();
    // 전체 화면 캔버스는 떠 있기만 해도 매 장면 섞는 계산이 들어서, 물결이 있을 때만 켜요
    canvas.style.display = "none";

    // 클릭 물결: 퍼지는 동안에만 그려요
    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        const t = Math.max(0, (now - r.born) / r.life);
        if (t >= 1) {
          rings.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - t, 3);
        ctx.beginPath();
        ctx.arc(r.x, r.y, 6 + ease * r.maxR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${r.alpha * (1 - t)})`;
        ctx.lineWidth = r.width;
        ctx.stroke();
      }
      raf = rings.length ? requestAnimationFrame(draw) : 0;
      if (!raf) canvas.style.display = "none";
    };
    const onDown = (e: PointerEvent) => {
      const born = performance.now();
      canvas.style.display = "";
      rings.push({ x: e.clientX, y: e.clientY, born, life: 900, maxR: 70, alpha: 0.7, width: 1.4 });
      rings.push({ x: e.clientX, y: e.clientY, born, life: 1300, maxR: 130, alpha: 0.35, width: 1 });
      if (!raf) raf = requestAnimationFrame(draw);
    };

    img.addEventListener("load", paint);
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", resize);
    root.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("wave-cursor");
      img.removeEventListener("load", paint);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", resize);
      root.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <>
      {/* mix-blend-difference: 물결이 어두운 화면에서는 흰색, 흰 견적서 위에서는 검은색으로 보여요 */}
      <canvas
        ref={canvasRef}
        aria-hidden
        className="no-print pointer-events-none fixed inset-0 z-[60] h-screen w-screen mix-blend-difference"
      />
      <div ref={boxRef} aria-hidden className="no-print pointer-events-none fixed top-0 left-0 z-[60] opacity-0">
        <span
          ref={dotRef}
          className="absolute -top-1.5 -left-1.5 size-3 rounded-full bg-(image:--GRA_1) transition duration-200 data-[state=hidden]:scale-0 data-[state=ring]:scale-150 data-[state=ring]:[mask:radial-gradient(circle,transparent_48%,#000_54%)]"
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- 작은 그림을 바로바로 바꿔 끼워야 해서 <img>를 써요 */}
        <img
          ref={imgRef}
          alt=""
          className="absolute -top-10 -left-10 size-20 max-w-none scale-0 -rotate-12 object-contain opacity-0 transition duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] data-[on=true]:scale-100 data-[on=true]:rotate-6 data-[on=true]:opacity-100"
        />
      </div>
    </>
  );
}
