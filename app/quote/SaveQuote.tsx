"use client";

import { useState } from "react";
import { copyText } from "@/lib/copy";

export type SaveState =
  | { kind: "saving" }
  | { kind: "saved"; id: string }
  | { kind: "error"; message: string };

/** [S6] 견적서 위에 보이는 저장 상태 + 링크 복사 */
export default function SaveQuote({
  state,
  onRetry,
  base,
  noPrice = false,
}: {
  state: SaveState;
  onRetry: () => void;
  /** 견적서 주소의 앞부분 (lib/studio.ts quoteBase) */
  base: string;
  /** 따로 견적을 드리는 의뢰는 견적서가 아니라 의뢰 내용이에요 */
  noPrice?: boolean;
}) {
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");

  if (state.kind === "saving") {
    return <Box>{noPrice ? "의뢰 내용을" : "견적서를"} 저장하는 중이에요…</Box>;
  }

  if (state.kind === "error") {
    return (
      <Box>
        <span>{state.message}</span>
        <button onClick={onRetry} className="ml-3 underline underline-offset-2">
          다시 저장
        </button>
      </Box>
    );
  }

  const path = `${base}${state.id}`;
  const copy = async () => {
    setCopied((await copyText(`${window.location.origin}${path}`)) ? "ok" : "fail");
    setTimeout(() => setCopied(""), 2500);
  };

  return (
    <Box>
      <span>{noPrice ? "의뢰 내용이 저장됐어요. 링크로 다시 볼 수 있어요." : "견적서가 저장됐어요. 링크로 다시 보거나 공유할 수 있어요."}</span>
      <span className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={copy}
          className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white"
        >
          {copied === "ok" ? "복사했어요" : copied === "fail" ? "복사하지 못했어요" : noPrice ? "링크 복사" : "견적서 링크 복사"}
        </button>
        <a
          href={path}
          target="_blank"
          rel="noopener"
          className="rounded-full border border-line px-4 py-2 text-sm hover:bg-tint"
        >
          새 창에서 열기
        </a>
      </span>
    </Box>
  );
}

function Box({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="status"
      className="no-print mb-4 flex flex-col rounded-2xl border border-line px-5 py-4 text-sm leading-relaxed"
    >
      {children}
    </div>
  );
}
