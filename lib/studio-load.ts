import "server-only";
import { FLOW_SLUG, FLOW_STUDIO, isSlug, toStudio, type Studio, type StudioRow } from "./studio";
import { createPublicClient } from "./supabase/public";

const COLUMNS =
  "slug, name, designer_name, contact_email, rate_small, rate_large, booked_until, revisions, after_days, upfront, source_files, greeting, brand_color, logo, quotes_left";

/** 주소로 스튜디오 찾기. 없으면 null, 못 읽으면 오류를 내요 (틀린 단가로 계산하지 않으려고요) */
export async function loadStudio(slug: unknown): Promise<Studio | null> {
  if (slug === FLOW_SLUG) return FLOW_STUDIO;
  if (!isSlug(slug)) return null;
  const studios = createPublicClient(undefined, slug).from("studios");
  const [{ data, error }, career] = await Promise.all([
    studios.select(COLUMNS).eq("slug", slug).maybeSingle(),
    // 경력은 0012를 실행해야 읽을 수 있어요. 못 읽어도 견적은 그대로 되게 따로 읽어요
    studios.select("career").eq("slug", slug).maybeSingle(),
  ]);
  if (error) throw new Error(error.message);
  return data ? toStudio(data as StudioRow, career.data?.career ?? null) : null;
}
