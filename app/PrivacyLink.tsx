"use client";

import dynamic from "next/dynamic";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// 처리방침 글은 길어서, 누를 때만 내려받아요
const PrivacyContent = dynamic(() => import("./privacy/PrivacyContent"), {
  ssr: false,
  loading: () => <p className="py-24 text-center text-soft">불러오는 중이에요…</p>,
});

/** 개인정보처리방침을 지금 화면 위에 모달로 열어요. 새 탭으로 열면 /privacy 화면이 나와요 */
export default function PrivacyLink({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a
        href="/privacy"
        className={className}
        onClick={(e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          setOpen(true);
        }}
      >
        개인정보처리방침
      </a>
      {open && createPortal(<PrivacyDialog onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function PrivacyDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  // 화면에서 사라지기 전에 닫아야 눌렀던 링크로 초점이 돌아가요
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label="개인정보처리방침"
      onCancel={onClose}
      // 바깥의 어두운 부분을 누르면 닫아요
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto h-dvh max-h-none w-full max-w-3xl overflow-hidden bg-background text-foreground backdrop:bg-black/70 sm:h-[86dvh] sm:rounded-3xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 justify-end border-b border-line px-3 py-2">
          <button type="button" onClick={onClose} className="min-h-11 rounded-full px-4 text-base font-semibold hover:bg-tint">
            닫기
          </button>
        </div>
        <div tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-8 pb-12 outline-none sm:px-8">
          <PrivacyContent />
        </div>
      </div>
    </dialog>
  );
}
