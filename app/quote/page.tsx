import type { Metadata } from "next";
import { tossPublic } from "@/lib/toss";
import QuoteChat from "./QuoteChat";

export const metadata: Metadata = {
  title: "홈페이지·브랜딩 견적 문의",
  description: "몇 가지 질문에 답하면 홈페이지, 브랜딩, 상세페이지, 인쇄물 디자인 견적서를 바로 받을 수 있어요. 로그인은 필요 없어요.",
};

export default function QuotePage() {
  return (
    <main className="dark-page relative isolate flex flex-1 flex-col">
      <QuoteChat toss={tossPublic()} />
    </main>
  );
}
