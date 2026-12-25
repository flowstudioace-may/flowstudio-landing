"use client";

import { useEffect, useState, type ReactNode } from "react";

/** 화면을 따라다니는 버튼. 페이지 안의 같은 버튼(data-cta)이 보일 때는 두 개가 되지 않게 숨어요 */
export default function FloatingCta({ children }: { children: ReactNode }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setShow(seen.size === 0);
    });
    document.querySelectorAll("[data-cta]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex justify-center transition-[opacity,translate,visibility] duration-300 motion-reduce:transition-none lg:right-8 lg:bottom-8 lg:justify-end ${show ? "" : "invisible translate-y-6 opacity-0"}`}
    >
      <div className="pointer-events-auto">{children}</div>
    </div>
  );
}
