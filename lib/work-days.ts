import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { resolveDays, type WorkDays } from "./pricing";
import { FLOW_SLUG } from "./studio";
import { createPublicClient } from "./supabase/public";

// 대시보드에서 고친 작업별 공수일을 읽어요 (supabase/migrations/0008_work_days.sql)

/** 공수일을 저장하면 이 이름표가 붙은 화면을 새로 만들어요 */
export const WORK_DAYS_TAG = "work-days";

/** 지금 공수일. 못 읽으면 오류를 내요. 틀린 금액으로 저장하지 않으려고요 */
export async function loadWorkDays(slug: string = FLOW_SLUG): Promise<WorkDays> {
  const { data, error } = await createPublicClient(undefined, slug).from("work_days").select("days").eq("studio_slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  return resolveDays(data?.days);
}

/** FLOW STUDIO 견적 화면에 미리 보여줄 공수일. 저장할 때는 서버가 loadWorkDays로 다시 읽어요 */
export async function cachedWorkDays(): Promise<WorkDays> {
  "use cache";
  cacheTag(WORK_DAYS_TAG);
  cacheLife("hours");
  try {
    return await loadWorkDays();
  } catch (e) {
    console.error("[work-days]", e instanceof Error ? e.message : e);
    return resolveDays(null);
  }
}
