"use client";

import { useState } from "react";
import { copyText } from "@/lib/copy";

/** 지금 사이트 주소를 붙인 링크를 복사해요. what: 버튼이 여러 개일 때 화면 읽기 프로그램이 구분해서 읽을 이름 */
export default function CopyLink({ path, label, what }: { path: string; label: string; what?: string }) {
  const [state, setState] = useState<"" | "ok" | "fail">("");
  const copy = async () => {
    const ok = await copyText(`${window.location.origin}${path}`);
    setState(ok ? "ok" : "fail");
    setTimeout(() => setState(""), 2500);
  };
  const done = state === "ok" ? "복사했어요" : state === "fail" ? "복사하지 못했어요" : "";
  return (
    <>
      <button type="button" onClick={copy} className="min-h-11 rounded-full border border-line bg-raised px-4 text-sm font-semibold whitespace-nowrap hover:bg-tint">
        {what && <span className="sr-only">{what} </span>}
        {done || label}
      </button>
      {/* 버튼 안에 두면 버튼 이름이 읽히지 않아서 따로 알려요 */}
      <span role="status" className="sr-only">{done}</span>
    </>
  );
}
