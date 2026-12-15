import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * [S7] 로그인한 디자이너로 Supabase에 접근하는 연결이에요.
 * 브라우저 쿠키에 있는 로그인 정보를 같이 보내서, RLS가 "누구인지" 알 수 있어요.
 * 서버 컴포넌트, 서버 액션, 라우트 핸들러에서 써요. 요청마다 새로 만들어요.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // 서버 컴포넌트에서는 쿠키를 쓸 수 없어요. 로그인 유지는 proxy.ts가 맡아요.
          }
        },
      },
    },
  );
}
