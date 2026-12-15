import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// [S7] Next.js 16에서는 middleware.ts 대신 proxy.ts 라는 이름을 써요
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

// 로그인이 필요한 주소에서만 실행해요. 메인·포트폴리오·클래스 페이지에는 영향이 없어요.
export const config = {
  matcher: ["/studio/:path*", "/login"],
};
