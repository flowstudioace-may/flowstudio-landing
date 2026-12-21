import { createClient } from "@supabase/supabase-js";

/**
 * 로그인 없이(고객 입장으로) Supabase에 접근하는 연결이에요.
 * 공개 키(publishable key)만 쓰기 때문에 RLS 규칙이 허용한 것만 할 수 있어요.
 *
 * quoteId를 주면 요청에 x-quote-id 를 붙여요.
 * RLS 규칙 B가 이 값과 같은 번호의 견적 1건만 읽게 해 줘요 (supabase/migrations/0001_quotes.sql).
 * studioSlug를 주면 x-studio-slug 를 붙여요. 그 주소의 스튜디오 설정과 공수일만 읽을 수 있어요 (0009_beta_studios.sql).
 */
export function createPublicClient(quoteId?: string, studioSlug?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase 주소나 공개 키가 .env.local 에 없어요.");
  }
  const headers: Record<string, string> = {};
  if (quoteId) headers["x-quote-id"] = quoteId;
  if (studioSlug) headers["x-studio-slug"] = studioSlug;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers },
  });
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 견적 번호 모양이 맞는지 (아무 글자나 넣은 주소 걸러내기) */
export const isQuoteId = (id: string) => UUID_RE.test(id);
