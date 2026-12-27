"use client";

import { useState } from "react";
import InAppNotice, { useInApp } from "../InAppNotice";

export default function PrintButton() {
  // 카카오톡 같은 앱 안에서는 인쇄 창이 열리지 않아서, 눌렀을 때 다른 브라우저로 안내해요
  const inApp = useInApp();
  const [blocked, setBlocked] = useState(false);
  return (
    <>
      <button onClick={() => (inApp ? setBlocked(true) : window.print())} className="min-h-11 rounded-full border border-line px-5 text-sm hover:bg-tint">
        인쇄·PDF로 저장
      </button>
      {blocked && <InAppNotice todo="인쇄와 PDF 저장이" className="order-last w-full" />}
    </>
  );
}
