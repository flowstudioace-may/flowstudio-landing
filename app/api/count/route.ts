import { STEPS } from "@/lib/count";
import { createPublicClient } from "@/lib/supabase/public";
import { cleanUtm } from "@/lib/utm";

const done = () => new Response(null, { status: 204 });

/** 방문과 단계별 횟수를 하나 올려요 (lib/count.ts, 0014). 세지 못해도 방문자에게는 알리지 않아요 */
export async function POST(request: Request) {
  // 다른 사이트에서 보낸 것은 세지 않아요
  if ((request.headers.get("sec-fetch-site") ?? "same-origin") !== "same-origin") return done();
  const body = await request.json().catch(() => null);
  const page = body?.page;
  if (!STEPS.includes(body?.step) || typeof page !== "string" || !/^[a-z0-9/_-]{0,80}$/.test(page)) return done();
  const { error } = await createPublicClient().rpc("count_step", { p_step: body.step, p_page: page, p_source: cleanUtm(body.source) });
  if (error) {
    console.error("[count]", error.code, error.message);
    // 왜 저장되지 않았는지 찾을 수 있게 오류 번호만 돌려줘요
    return Response.json({ code: error.code }, { status: 500 });
  }
  return done();
}
