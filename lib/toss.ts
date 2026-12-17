import "server-only";
import { DEPOSIT_AMOUNT, depositOrderId } from "./deposit";

// 토스페이먼츠 연결 [S8]. 비밀 키를 쓰기 때문에 서버에서만 불러요.
// 문서: https://docs.tosspayments.com/reference
const API = "https://api.tosspayments.com/v1/payments";

/**
 * 키 두 개가 제대로 있을 때만 결제를 열어요. 없으면 null → 화면에 예약금 안내가 나오지 않아요.
 * 결제창에는 "API 개별 연동 키"(test_ck / test_sk)를 써요. 테스트 키와 실제 키를 섞으면 열지 않아요.
 */
function keys() {
  const client = process.env.TOSS_CLIENT_KEY?.trim() ?? "";
  const secret = process.env.TOSS_SECRET_KEY?.trim() ?? "";
  const c = /^(test|live)_ck_/.exec(client);
  const s = /^(test|live)_sk_/.exec(secret);
  if (!c || !s || c[1] !== s[1]) return null;
  return { client, secret, isTest: c[1] === "test" };
}

export type TossPublic = { clientKey: string; isTest: boolean };

/** 화면에 넘겨도 되는 값만 (비밀 키는 절대 넘기지 않아요) */
export function tossPublic(): TossPublic | null {
  const k = keys();
  return k && { clientKey: k.client, isTest: k.isTest };
}

const auth = (secret: string) => `Basic ${Buffer.from(`${secret}:`).toString("base64")}`;

type TossPayment = { status?: string; orderId?: string; totalAmount?: number };

const isDone = (p: TossPayment, quoteId: string) =>
  p.status === "DONE" && p.orderId === depositOrderId(quoteId) && p.totalAmount === DEPOSIT_AMOUNT;

export type DepositStatus = "none" | "paid" | "canceled" | "unknown";

/** 예약금을 냈는지 토스에 직접 물어봐요. 우리 쪽에 따로 적어 두지 않아서 꾸며낼 수 없어요. */
export async function getDepositStatus(quoteId: string): Promise<DepositStatus> {
  const k = keys();
  if (!k) return "unknown";
  try {
    const res = await fetch(`${API}/orders/${depositOrderId(quoteId)}`, {
      headers: { Authorization: auth(k.secret) },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const body = await res.json();
    if (res.status === 404 && body.code === "NOT_FOUND_PAYMENT") return "none";
    if (!res.ok) {
      console.error("[toss] 조회", res.status, body.code);
      return "unknown";
    }
    if (isDone(body, quoteId)) return "paid";
    if (body.status === "CANCELED" || body.status === "PARTIAL_CANCELED") return "canceled";
    // READY, IN_PROGRESS, ABORTED, EXPIRED: 아직 돈이 나가지 않은 상태
    return "none";
  } catch (e) {
    console.error("[toss] 조회", e instanceof Error ? e.name : "error");
    return "unknown";
  }
}

/** 결제 승인. 이때 실제로 결제돼요. 금액과 주문번호는 서버가 정한 값으로만 보내요. */
export async function confirmDeposit(quoteId: string, paymentKey: string): Promise<boolean> {
  const k = keys();
  if (!k) return false;
  try {
    const res = await fetch(`${API}/confirm`, {
      method: "POST",
      headers: {
        Authorization: auth(k.secret),
        "Content-Type": "application/json",
        "Idempotency-Key": paymentKey, // 새로고침해도 한 번만 승인
      },
      body: JSON.stringify({ paymentKey, orderId: depositOrderId(quoteId), amount: DEPOSIT_AMOUNT }),
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });
    const body = await res.json();
    if (res.ok && isDone(body, quoteId)) return true;
    console.error("[toss] 승인", res.status, body.code ?? body.status);
  } catch (e) {
    console.error("[toss] 승인", e instanceof Error ? e.name : "error");
  }
  // 응답을 못 받았거나 이미 승인된 주문이면, 실제로 결제됐는지 한 번 더 확인해요
  return (await getDepositStatus(quoteId)) === "paid";
}
