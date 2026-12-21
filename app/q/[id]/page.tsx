import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isQuoteExpired, quoteDepositTerms } from "@/lib/deposit";
import { calculateQuote, type Answers } from "@/lib/pricing";
import { createPublicClient, isQuoteId } from "@/lib/supabase/public";
import { getDepositStatus, tossPublic } from "@/lib/toss";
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
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pay?: string | string[] }>;
}) {
  const { id } = await params;
  const { pay } = await searchParams;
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

  // [S8] 예약금: 키가 있고, 유효기간 안이고, 아직 안 냈을 때만 결제 버튼을 보여줘요
  const toss = tossPublic();
  const terms = quoteDepositTerms(calculateQuote(data.answers as Answers));
  const status = toss && terms ? await getDepositStatus(id) : null;
  const expired = isQuoteExpired(data.created_at);

  return (
    <main className="dark-page flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <QuoteSheet answers={data.answers as Answers} issuedAt={data.created_at} paid={status === "paid"}>
          {toss && terms && status === "none" && !expired && (
            <DepositBox
              quoteId={id}
              terms={terms}
              toss={toss}
              initialError={pay === "fail" ? "결제가 끝나지 않았어요. 다시 시도해 주세요." : ""}
            />
          )}
          {status === "paid" && (
            <Notice>
              예약이 확정됐어요. 디자이너가 검토한 뒤 작업 범위에 따라 금액이 환급되거나 추가될 수 있어요.
              {toss?.isTest && " (테스트 결제라 실제 돈은 나가지 않았어요.)"}
            </Notice>
          )}
          {status === "canceled" && <Notice>예약금 결제가 취소됐어요. 다시 예약하려면 디자이너에게 연락해 주세요.</Notice>}
          {status === "unknown" && (
            <Notice>결제 상태를 확인하지 못했어요. 잠시 뒤 새로고침해 주세요.</Notice>
          )}
          {status === "none" && expired && (
            <Notice>유효기간이 지난 견적이라 예약금 할인을 받을 수 없어요. 새 견적을 받아 주세요.</Notice>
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

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="no-print mt-6 rounded-2xl bg-accent/10 px-5 py-4 text-sm leading-relaxed">
      {children}
    </p>
  );
}
