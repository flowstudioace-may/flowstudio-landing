"use client";

import { useState } from "react";

/** 지금 사이트 주소를 붙인 링크를 복사해요 */
export default function CopyLink({ path, label }: { path: string; label: string }) {
  const [state, setState] = useState<"" | "ok" | "fail">("");
  const copy = async () => {
    const ok = await navigator.clipboard.writeText(`${window.location.origin}${path}`).then(
      () => true,
      () => false,
    );
    setState(ok ? "ok" : "fail");
    setTimeout(() => setState(""), 2500);
  };
  return (
    <button type="button" onClick={copy} className="min-h-11 rounded-full border border-line bg-raised px-4 text-sm font-semibold whitespace-nowrap hover:bg-tint">
      <span role="status">{state === "ok" ? "복사했어요" : state === "fail" ? "복사하지 못했어요" : label}</span>
    </button>
  );
}
