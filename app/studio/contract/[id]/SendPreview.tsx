"use client";

import { useEffect, useRef } from "react";
import type { Contract } from "@/lib/contract";
import Sheet from "../Sheet";

/** 보내기 전에 고객이 받을 계약서를 화면 전체로 보여줘요 */
export default function SendPreview({ contract, sign, to, amount, onSend, onClose }: { contract: Contract; sign: string; to?: string; amount?: string; onSend: () => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current;
    d?.showModal();
    // 뒤의 화면이 같이 움직이지 않게 해요
    const before = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = before;
      d?.close();
    };
  }, []);
  const today = new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Seoul" });

  return (
    <dialog ref={dialog} aria-labelledby="send-title" onCancel={(e) => { e.preventDefault(); onClose(); }} className="no-print m-0 h-dvh max-h-none w-screen max-w-none bg-background p-0 text-foreground">
      <div className="flex h-full flex-col">
        <div className="shrink-0 border-b border-line bg-raised px-4 py-3">
          <div className="mx-auto max-w-4xl">
            <h2 id="send-title" className="text-xl font-bold">
              고객에게 이렇게 보내요
            </h2>
            <dl className="mt-1 flex flex-wrap gap-x-6 text-sm">
              <div><dt className="inline text-soft">받는 사람 </dt><dd className="inline font-semibold break-all">{to ?? "확인하지 못했어요"}</dd></div>
              <div><dt className="inline text-soft">계약 금액 </dt><dd className="inline font-semibold">{amount}</dd></div>
            </dl>
            <p className="mt-1 text-sm text-soft">보낸 뒤에는 내용을 고칠 수 없어요. 계약일은 고객이 서명하는 날로 적혀요.</p>
          </div>
        </div>
        <div tabIndex={0} aria-label="보낼 계약서" className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-6">
          <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-line">
            <Sheet c={{ ...contract, signatures: { mine: sign, date: today } }} />
          </div>
        </div>
        <div className="shrink-0 border-t border-line bg-raised px-4 py-3">
          <div className="mx-auto flex max-w-4xl gap-2">
            <button type="button" onClick={onClose} className="min-h-12 rounded-full border border-line px-6 font-semibold">
              돌아가기
            </button>
            <button type="button" onClick={onSend} disabled={!to} className="min-h-12 flex-1 rounded-full bg-accent-dark px-6 font-semibold text-white hover:bg-accent disabled:opacity-60">
              보내기
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
