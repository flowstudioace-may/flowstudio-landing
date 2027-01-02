import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * 서버만 쓰는 연결이에요. 비밀 키는 RLS를 건너뛰므로 전자서명에만 써요 (0016_contract_signatures.sql).
 * 키가 없으면 null → 전자서명 화면은 "준비 중"으로 보여요.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  return url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}
