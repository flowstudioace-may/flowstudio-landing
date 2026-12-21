import { NextResponse, type NextRequest } from "next/server";
import { DEPOSIT_AMOUNT, depositOrderId, isQuoteExpired, quoteDepositTerms } from "@/lib/deposit";
import { calculateQuote, type Answers } from "@/lib/pricing";
import { createPublicClient, isQuoteId } from "@/lib/supabase/public";
import { confirmDeposit } from "@/lib/toss";

/**
 * [S8] 결제창에서 카드 인증이 끝나면 토스가 고객을 여기로 보내요.
 * 주소에 붙어 온 값(주문번호, 금액)은 고칠 수 있으니, 맞는지 확인한 다음에만 승인해요.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const go = (path: string) => NextResponse.redirect(new URL(path, request.url), 303);
  if (!isQuoteId(id)) return go("/quote");

  const fail = () => go(`/q/${id}?pay=fail`);
  const sp = request.nextUrl.searchParams;
  const paymentKey = sp.get("paymentKey") ?? "";
  if (!/^[\w-]{1,200}$/.test(paymentKey)) return fail();
  if (sp.get("orderId") !== depositOrderId(id)) return fail();
  if (Number(sp.get("amount")) !== DEPOSIT_AMOUNT) return fail();

  const { data } = await createPublicClient(id)
    .from("quotes")
    .select("answers, created_at")
    .eq("id", id)
    .maybeSingle();
  if (!data) return fail();
  if (!quoteDepositTerms(calculateQuote(data.answers as Answers))) return fail();
  if (isQuoteExpired(data.created_at)) return go(`/q/${id}?pay=expired`);

  return (await confirmDeposit(id, paymentKey)) ? go(`/q/${id}`) : fail();
}
