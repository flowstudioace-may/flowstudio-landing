import type { Metadata } from "next";
import { Great_Vibes, Lora, Montserrat } from "next/font/google";
import { Suspense } from "react";
import { SITE_URL } from "@/lib/site";
import PrivacyLink from "./PrivacyLink";
import WaveCursor from "./WaveCursor";
import UtmMemory from "./UtmMemory";
import QuoteFab from "./QuoteFab";
import SiteHeader from "./SiteHeader";
import "./globals.css";

// 브랜드 글꼴: 영문 라벨·슬로건은 Montserrat, 강조 단어는 Lora 이탤릭 (docs/컬러.json)
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" });
// "flow" 단어만 쓰는 스크립트체
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-great-vibes", display: "swap" });
const lora = Lora({ subsets: ["latin"], style: "italic", weight: "600", variable: "--font-lora", display: "swap" });

export const metadata: Metadata = {
  // 배포 주소 (공유 미리보기 이미지 주소를 만들 때 써요)
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FLOW STUDIO · 홈페이지 제작·브랜딩 1인 웹스튜디오",
    template: "%s · FLOW STUDIO",
  },
  description: "실무 6년 차 웹 디자이너가 운영하는 1인 웹스튜디오 FLOW STUDIO. 포트폴리오를 보고 몇 가지 질문에 답하면 견적서를 바로 받을 수 있어요.",
  // 같은 화면이 다른 주소(vercel.app)로도 열려서, 대표 주소를 알려줘요
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: "FLOW STUDIO", locale: "ko_KR", url: "./" },
  twitter: { card: "summary_large_image" },
  // 검색엔진 소유확인 코드 (비밀 정보 아님). 지우면 등록이 풀려요
  verification: {
    other: { "naver-site-verification": "20301115775bef6cd184656cce650dee459c4ad6" },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`h-full antialiased ${montserrat.variable} ${lora.variable} ${greatVibes.variable}`}>
      <body className="min-h-full flex flex-col">
        {/* 나중에 /q/[번호] 같은 주소가 생겨도 빌드가 멈추지 않도록 Suspense로 감싸요 */}
        <Suspense fallback={<div className="site-chrome h-14 border-b border-line" />}>
          <SiteHeader />
        </Suspense>
        {children}
        <Suspense>
          <UtmMemory />
          <QuoteFab />
        </Suspense>
        <div className="site-chrome">
          <WaveCursor />
        </div>
        <footer className="site-chrome no-print border-t border-line">
          <div className="mx-auto flex max-w-6xl items-center gap-5 px-4 py-6 text-xs text-soft sm:px-6">
            <span>© FLOW STUDIO</span>
            <PrivacyLink className="py-2 font-semibold underline-offset-4 hover:text-foreground hover:underline" />
          </div>
        </footer>
      </body>
    </html>
  );
}
