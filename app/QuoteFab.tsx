"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// 오른쪽 아래에 늘 떠 있는 견적 버튼
// 견적 화면(/quote)과 견적서(/q/[번호]), 디자이너 로그인·견적함(고객용 화면이 아님)에서는 숨겨요.
// 클래스 사이트(flowstudio-landing)에도 같은 모양의 버튼(.qfab)이 있어요.
// 계약서 양식(/contract)은 화면 아래에 저장 버튼이 붙어 있어서 숨겨요.
// 블로그 글(/blog/글주소)은 버튼이 본문을 가리고, 글 끝에 견적 버튼이 따로 있어서 숨겨요.
const HIDDEN_ON = ["/q", "/s/", "/join", "/beta", "/login", "/studio", "/blog/", "/contract", "/sign/", "/pricing"];

export default function QuoteFab() {
  const pathname = usePathname();
  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  return (
    <Link
      href="/quote"
      className="no-print group isolate fixed bottom-4 right-4 z-40 flex items-center gap-3 rounded-full bg-gradient-to-r from-[#2f6bff] to-[#36a8ff] py-2.5 pl-5 pr-2.5 text-white shadow-[0_12px_32px_-6px_rgba(47,107,255,0.6)] ring-1 ring-white/20 transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-6px_rgba(47,107,255,0.75)] sm:bottom-8 sm:right-8"
    >
      <span className="fab-ping absolute inset-0 -z-10 rounded-full bg-[#2f6bff]/30" />
      <span className="grid leading-tight">
        <span className="text-[15px] font-bold">견적 받기</span>
        <span className="hidden text-xs text-white/75 sm:block">질문에 답하면 바로 나와요</span>
      </span>
      <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#2f6bff] transition group-hover:translate-x-0.5">
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </Link>
  );
}
