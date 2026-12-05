import type { Metadata } from "next";
import Link from "next/link";
import QuoteChat from "./QuoteChat";

export const metadata: Metadata = {
  title: "견적 받기 · FLOW STUDIO",
};

export default function QuotePage() {
  return (
    <main className="flex flex-1 flex-col">
      <header className="no-print border-b border-line">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-sm font-bold tracking-[0.2em]">
            FLOW STUDIO
          </Link>
          <span className="text-xs text-soft">견적 도우미</span>
        </div>
      </header>
      <QuoteChat />
    </main>
  );
}
