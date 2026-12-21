import { notFound, redirect } from "next/navigation";
import { isQuoteExpired, quoteDepositTerms } from "@/lib/deposit";
import { calculateQuote, type Answers } from "@/lib/pricing";
import { FLOW_SLUG, chatPath, quoteBase, type Studio } from "@/lib/studio";
import { createPublicClient, isQuoteId } from "@/lib/supabase/public";
import DepositBox from "./DepositBox";
import PrintButton from "./PrintButton";
import QuoteSheet from "./QuoteSheet";

/** [S6] 저장된 견적서. 로그인 없이 링크(번호)만 알면 그 1건을 볼 수 있어요. /q/번호와 /s/주소/q/번호가 같이 써요 */
export default async function SavedQuote({ id, studio }: { id: string; studio: Studio }) {
  if (!isQuoteId(id)) notFound();

  // x-quote-id 를 붙여서 요청 → RLS 규칙 B가 이 번호 1건만 돌려줘요
  const { data, error } = await createPublicClient(id)
    .from("quotes")
    .select("answers, created_at, studio_slug")
    .eq("id", id)
    .maybeSingle();

  if (error) console.error("[q/[id]]", error.message);
  if (!data) notFound();
  // 다른 디자이너의 견적이면 그 디자이너의 주소로 보내요
  if (data.studio_slug !== studio.slug) redirect(`${quoteBase(data.studio_slug)}${id}`);

  // [S8] 예약금: 금액이 정해졌고 유효기간 안일 때만 결제 버튼을 보여줘요.
  // 결제가 FLOW STUDIO 페이앱으로 들어와서, 다른 디자이너의 견적에는 절대 보여주지 않아요
  const answers = data.answers as Answers;
  const terms = studio.slug === FLOW_SLUG ? quoteDepositTerms(calculateQuote(answers)) : null;
  const expired = isQuoteExpired(data.created_at);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-8 pb-28">
      <QuoteSheet studio={studio} answers={answers} issuedAt={data.created_at} quoteId={id} expired={expired}>
        {terms && !expired && <DepositBox quoteId={id} clientName={String(answers.client_name ?? "")} terms={terms} />}
        {terms && expired && (
          <p role="status" className="no-print mt-6 rounded-2xl bg-accent/10 px-5 py-4 text-sm leading-relaxed">
            유효기간이 지난 견적이라 예약금 할인을 받을 수 없어요. 새 견적을 받아 주세요.
          </p>
        )}
      </QuoteSheet>
      <div className="no-print mt-6 flex flex-wrap gap-3">
        <PrintButton />
        <a href={chatPath(studio.slug)} className="px-3 py-2.5 text-sm text-soft underline">
          새 견적 받기
        </a>
      </div>
    </div>
  );
}
