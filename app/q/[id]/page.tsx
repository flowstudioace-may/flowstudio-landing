import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Answers } from "@/lib/pricing";
import { createPublicClient, isQuoteId } from "@/lib/supabase/public";
import QuoteSheet from "../../quote/QuoteSheet";
import PrintButton from "./PrintButton";

// 견적서에는 고객 이름이 들어 있어서 검색엔진에 나오지 않게 해요
export const metadata: Metadata = {
  title: "견적서",
  robots: { index: false, follow: false },
};

/** [S6] 저장된 견적서 보기. 로그인 없이 링크(번호)만 알면 그 1건을 볼 수 있어요. */
export default async function SavedQuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isQuoteId(id)) notFound();

  // x-quote-id 를 붙여서 요청 → RLS 규칙 B가 이 번호 1건만 돌려줘요
  const supabase = createPublicClient(id);
  const { data, error } = await supabase
    .from("quotes")
    .select("answers, created_at")
    .eq("id", id)
    .maybeSingle();

  if (error) console.error("[q/[id]]", error.message);
  if (!data) notFound();

  return (
    <main className="dark-page flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <QuoteSheet answers={data.answers as Answers} issuedAt={data.created_at} />
        <div className="no-print mt-6 flex flex-wrap gap-3">
          <PrintButton />
          <a href="/quote" className="px-3 py-2.5 text-sm text-soft underline">
            새 견적 받기
          </a>
        </div>
      </div>
    </main>
  );
}
