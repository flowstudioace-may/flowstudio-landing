import { PHONE_ERROR, isPhone } from "@/lib/phone";
import { clientIp, overLimit } from "@/lib/rate-limit";
import { createPublicClient } from "@/lib/supabase/public";

const fail = (message: string, status: number) => Response.json({ ok: false, message }, { status });
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** 강의 신청 저장. 클래스 페이지(public/class)의 신청서가 불러요. 규칙은 DB가 한 번 더 확인해요 (0007) */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const course = text(body?.course).slice(0, 60);
  const name = text(body?.name).slice(0, 50);
  const phone = text(body?.phone).slice(0, 30);
  const days = (Array.isArray(body?.days) ? body.days : []).slice(0, 20).map((d: unknown) => text(d).slice(0, 20)).filter(Boolean);

  if (!course || !name) return fail("관심 과정과 이름을 확인해 주세요.", 400);
  if (!isPhone(phone)) return fail(PHONE_ERROR, 400);

  if (overLimit(`class|${await clientIp()}`, 5)) return fail("짧은 시간에 여러 번 신청했어요. 한 시간 뒤 다시 시도해 주세요.", 429);

  const { error } = await createPublicClient().from("class_applications").insert({ course, name, phone, days });
  if (error) {
    console.error("[class-apply]", error.message);
    return fail("신청을 저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.", 500);
  }
  return Response.json({ ok: true });
}
