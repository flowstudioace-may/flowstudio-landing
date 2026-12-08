import type { Metadata } from "next";
import { Suspense } from "react";
import QuoteFab from "./QuoteFab";
import SiteHeader from "./SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "FLOW STUDIO · 1인 웹스튜디오",
    template: "%s · FLOW STUDIO",
  },
  description: "실무 6년 차 웹 디자이너가 운영하는 1인 웹스튜디오 FLOW STUDIO. 포트폴리오를 보고 몇 가지 질문에 답하면 견적서를 바로 받을 수 있어요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {/* 나중에 /q/[번호] 같은 주소가 생겨도 빌드가 멈추지 않도록 Suspense로 감싸요 */}
        <Suspense fallback={<div className="h-14 border-b border-line" />}>
          <SiteHeader />
        </Suspense>
        {children}
        <Suspense>
          <QuoteFab />
        </Suspense>
        <footer className="no-print border-t border-line">
          <div className="mx-auto max-w-6xl px-4 py-8 text-xs text-soft sm:px-6">
            © FLOW STUDIO
          </div>
        </footer>
      </body>
    </html>
  );
}
