"use client";

import { useEffect, useRef } from "react";

// 파도 모양 마우스 커서
// - 동그라미 안에서 물결선이 출렁여요. 빨리 움직이면 파도가 커져요
// - 링크·버튼 위에서는 커서가 커지고 속이 채워져요
// - 클릭하면 물결이 바깥으로 퍼져요
// - 글자 입력 칸 위에서는 원래 커서(깜빡이는 막대)로 돌아가요
// - 마우스가 없는 기기(휴대폰)와 '동작 줄이기' 설정에서는 원래 커서를 써요
type Ring = { x: number; y: number; born: number; life: number; maxR: number; alpha: number; width: number };

const SIZE = 44; // 커서 그림 크기(px)
const C = SIZE / 2;
const HALF = 12; // 물결선 반쪽 길이

function wavePath(phase: number, amp: number, shift = 0) {
  let d = "";
  for (let x = -HALF; x <= HALF; x += 1) {
    const taper = 1 - (x / HALF) ** 2; // 양 끝은 잔잔하게
    const y = Math.sin(x * 0.42 + phase) * amp * taper + shift;
    d += `${x === -HALF ? "M" : "L"}${(C + x).toFixed(2)} ${(C + y).toFixed(2)}`;
  }
  return d;
}

export default function WaveCursor() {
  const boxRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<SVGPathElement>(null);
  const wave2Ref = useRef<SVGPathElement>(null);
  const fillRef = useRef<SVGCircleElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!fine || reduce || !box || !canvas || !ctx) return;

    document.documentElement.classList.add("wave-cursor");

    const target = { x: innerWidth / 2, y: innerHeight / 2 };
    const pos = { ...target };
    let phase = 0;
    let amp = 2.5;
    let scale = 1;
    let fill = 0;
    let hover = false;
    let press = false;
    let shown = false;
    let opacity = 0;
    let dpr = 1;
    const rings: Ring[] = [];

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
    };
    resize();

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!shown) {
        pos.x = target.x;
        pos.y = target.y;
      }
      shown = true;
      const el = e.target as Element | null;
      const typing = !!el?.closest("input, textarea, select, [contenteditable='true']");
      hover = !typing && !!el?.closest("a, button, [role='button'], label, summary");
      if (typing) shown = false;
    };
    const onDown = (e: PointerEvent) => {
      press = true;
      const now = performance.now();
      rings.push({ x: e.clientX, y: e.clientY, born: now, life: 900, maxR: 70, alpha: 0.7, width: 1.4 });
      rings.push({ x: e.clientX, y: e.clientY, born: now, life: 1300, maxR: 130, alpha: 0.35, width: 1 });
    };
    const onUp = () => (press = false);
    const onLeave = () => (shown = false);

    let raf = 0;
    const tick = (now: number) => {
      // 커서가 살짝 늦게 따라와서 물 위를 미끄러지는 느낌을 줘요
      const dx = target.x - pos.x;
      const dy = target.y - pos.y;
      pos.x += dx * 0.3;
      pos.y += dy * 0.3;
      const speed = Math.hypot(dx, dy);

      phase += 0.09 + Math.min(speed, 60) * 0.012;
      const wantAmp = 2.2 + Math.min(speed, 60) * 0.09 + (hover ? 1.5 : 0);
      amp += (wantAmp - amp) * 0.12;
      const wantScale = press ? 0.82 : hover ? 1.65 : 1;
      scale += (wantScale - scale) * 0.18;
      fill += ((hover ? 1 : 0) - fill) * 0.15;
      opacity += ((shown ? 1 : 0) - opacity) * 0.2;

      box.style.transform = `translate3d(${pos.x - C}px, ${pos.y - C}px, 0) scale(${scale.toFixed(3)})`;
      box.style.opacity = opacity.toFixed(3);
      waveRef.current?.setAttribute("d", wavePath(phase, amp));
      wave2Ref.current?.setAttribute("d", wavePath(phase - 1.1, amp * 0.6, 4.5));
      fillRef.current?.setAttribute("fill-opacity", (fill * 0.9).toFixed(3));

      // 클릭 물결
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        const t = (now - r.born) / r.life;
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
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    addEventListener("pointerup", onUp, { passive: true });
    addEventListener("resize", resize);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("wave-cursor");
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      removeEventListener("resize", resize);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  // mix-blend-difference: 어두운 화면에서는 흰색, 흰 견적서 위에서는 검은색으로 보여요
  return (
    <div aria-hidden className="no-print pointer-events-none fixed inset-0 z-[60] mix-blend-difference">
      <canvas ref={canvasRef} className="absolute inset-0 h-screen w-screen" />
      <div ref={boxRef} className="absolute top-0 left-0 opacity-0 will-change-transform" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} fill="none" stroke="white" strokeLinecap="round">
          <defs>
            <clipPath id="wave-cursor-clip">
              <circle cx={C} cy={C} r={C - 3} />
            </clipPath>
          </defs>
          <circle ref={fillRef} cx={C} cy={C} r={C - 3} fill="white" fillOpacity={0} strokeWidth={1} strokeOpacity={0.55} />
          <g clipPath="url(#wave-cursor-clip)">
            <path ref={waveRef} strokeWidth={1.6} />
            <path ref={wave2Ref} strokeWidth={1} strokeOpacity={0.5} />
          </g>
        </svg>
      </div>
    </div>
  );
}
