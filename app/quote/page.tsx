import type { Metadata } from "next";
import { tossPublic } from "@/lib/toss";
import QuoteChat from "./QuoteChat";

export const metadata: Metadata = {
  title: "견적 문의",
};

export default function QuotePage() {
  return (
    <main className="dark-page relative isolate flex flex-1 flex-col">
      <QuoteChat toss={tossPublic()} />
    </main>
  );
}
