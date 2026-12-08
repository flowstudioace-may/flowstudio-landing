import type { Metadata } from "next";
import QuoteChat from "./QuoteChat";

export const metadata: Metadata = {
  title: "견적 문의",
};

export default function QuotePage() {
  return (
    <main className="dark-page flex flex-1 flex-col">
      <QuoteChat />
    </main>
  );
}
