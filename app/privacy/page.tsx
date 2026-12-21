import type { Metadata } from "next";
import PrivacyContent from "./PrivacyContent";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: "FLOW STUDIO가 어떤 개인정보를 왜 받고, 얼마나 보관하고, 어디에 맡기는지 알려드려요.",
};

export default function PrivacyPage() {
  return (
    <main className="dark-page flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-16 sm:px-6 md:pt-24">
        <PrivacyContent />
      </div>
    </main>
  );
}
