import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isQuoteExpired, quoteDepositTerms } from "@/lib/deposit";
import { calculateQuote, type Answers } from "@/lib/pricing";
import { createPublicClient, isQuoteId } from "@/lib/supabase/public";
import DepositBox from "../../quote/DepositBox";
import QuoteSheet from "../../quote/QuoteSheet";
import PrintButton from "./PrintButton";

// 견적서에는 고객 이름이 들어 있어서 검색엔진에 나오지 않게 해요
export const metadata: Metadata = {
  title: "견적서",
  robots: { index: false, follow: false },
};

/** [S6] 저장된 견적서 보기. 로그인 없이 링크(번호)만 알면 그 1건을 볼 수 있어요. */
export default async function SavedQuotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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

  // [S8] 예약금: 금액이 정해졌고 유효기간 안일 때만 결제 버튼을 보여줘요
  const answers = data.answers as Answers;
  const terms = quoteDepositTerms(calculateQuote(answers));
  const expired = isQuoteExpired(data.created_at);

  return (
    <main className="dark-page flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-3xl px-4 pt-8 pb-28">
        <QuoteSheet answers={answers} issuedAt={data.created_at} quoteId={id} expired={expired}>
          {terms && !expired && <DepositBox quoteId={id} clientName={String(answers.client_name ?? "")} terms={terms} />}
          {terms && expired && (
            <p role="status" className="no-print mt-6 rounded-2xl bg-accent/10 px-5 py-4 text-sm leading-relaxed">
              유효기간이 지난 견적이라 예약금 할인을 받을 수 없어요. 새 견적을 받아 주세요.
            </p>
          )}
        </QuoteSheet>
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
