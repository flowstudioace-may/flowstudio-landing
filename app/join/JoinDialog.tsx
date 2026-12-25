"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/** 가입 화면의 알림창. 바깥을 눌러서는 닫히지 않아요 (적은 내용을 확인하는 창이라 실수로 닫히지 않게) */
export default function JoinDialog({ title, onClose, busy = false, children, actions }: { title: string; onClose: () => void; busy?: boolean; children: ReactNode; actions: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="join-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-3xl bg-raised text-foreground shadow-2xl backdrop:bg-black/50"
    >
      {/* 내용이 길면 가운데만 움직이고, 제목과 버튼은 늘 보여요 */}
      <div className="flex max-h-[85dvh] flex-col p-6 sm:p-8">
      <h2 id="join-dialog-title" className="text-xl font-bold">
        {title}
      </h2>
      <div className="mt-4 min-h-0 overflow-y-auto leading-relaxed">{children}</div>
      <div className="mt-6 flex shrink-0 gap-3">{actions}</div>
      </div>
    </dialog>
  );
}
