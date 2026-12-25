"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/copy";

const noChange = () => () => {};

/** 고객에게 보낼 내 링크. 마이페이지에서 가장 먼저 보여요 */
export default function MyLink({ path, note }: { path: string; note?: string }) {
  const origin = useSyncExternalStore(noChange, () => window.location.origin, () => "");
  const url = `${origin}${path}`;
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"" | "ok" | "fail">("");

  const copy = async () => {
    const ok = await copyText(url);
    setState(ok ? "ok" : "fail");
    // 복사가 막히면 주소를 골라 둬서 직접 복사할 수 있게 해요
    if (!ok) input.current?.select();
    else setTimeout(() => setState(""), 3000);
  };

  return (
    <section aria-labelledby="my-link" className="mt-6 rounded-3xl bg-accent-dark p-5 text-white sm:p-7">
      <h2 id="my-link" className="text-xl font-bold sm:text-2xl">
        고객에게 보낼 내 링크
      </h2>
      <p className="mt-1 text-white/85">이 주소를 보내면 고객이 바로 견적을 받아볼 수 있어요.</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          ref={input}
          readOnly
          aria-label="내 링크"
          value={url}
          onFocus={(e) => e.target.select()}
          className="min-h-13 min-w-0 flex-1 rounded-xl bg-white px-4 text-base font-semibold text-ellipsis text-[#252525] outline-none focus-visible:ring-4 focus-visible:ring-white/50"
        />
        <button type="button" onClick={copy} className="min-h-13 shrink-0 rounded-xl bg-[#252525] px-7 font-semibold text-white hover:bg-black sm:min-w-36">
          {state === "ok" ? "✓ 복사했어요" : "링크 복사"}
        </button>
      </div>
      <p role="status" className={state ? "mt-3 text-sm font-medium" : "sr-only"}>
        {state === "ok" ? "카카오톡이나 메일에 붙여넣어 보내세요." : state === "fail" ? "자동으로 복사하지 못했어요. 위의 주소를 길게 누르거나 Ctrl+C로 복사해 주세요." : ""}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-5">
        <a href={path} target="_blank" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
          고객 화면 미리 보기
        </a>
        {note && <p className="text-sm text-white/85">{note}</p>}
      </div>
    </section>
  );
}
