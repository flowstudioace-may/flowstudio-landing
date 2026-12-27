import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Google에서 돌아오는 주소. 로그인을 마치고 마이페이지로 보내요. 스튜디오가 없으면 마이페이지가 가입 화면으로 보내요 */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/studio", request.url));
    console.error("[google] 돌아오기", error.code ?? error.message);
  } else {
    console.error("[google] 돌아오기", request.nextUrl.searchParams.get("error_description") ?? "code 없음");
  }
  return NextResponse.redirect(new URL("/login?error=google", request.url));
}
