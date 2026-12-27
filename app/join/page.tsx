import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import GoogleButton from "../GoogleButton";
import { signOut } from "../login/actions";
import JoinForm from "./JoinForm";

export const metadata: Metadata = {
  title: "FAIRQUOTE Beta 가입",
  description: "내 단가와 로고로 견적 챗봇을 만들어요.",
  robots: { index: false, follow: false },
};

/** [S14] 디자이너 가입. Google로 로그인한 다음 스튜디오 정보를 적어요 (decisions.md D46) */
export default function JoinPage() {
  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-4 py-16">
      <h1 className="text-3xl font-bold">내 AI 견적 파트너 만들기</h1>
      <p className="mt-3 leading-relaxed text-soft">
        하루 단가를 넣으면 고객의 질문에 답하고 견적서를 보여주는 페이지가 생겨요. 지금은 무료 Beta예요.
      </p>
      <div className="mt-10">
        <Suspense fallback={<p className="text-soft">가입 화면을 여는 중이에요…</p>}>
          <Step />
        </Suspense>
      </div>
    </main>
  );
}

async function Step() {
  await connection();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub)
    return (
      <>
        <GoogleButton label="Google로 시작하기" />
        <p className="mt-3 text-sm leading-relaxed text-soft">비밀번호를 따로 만들지 않아요. 다음 화면에서 스튜디오 이름과 하루 단가를 적으면 끝나요. 이미 가입했다면 같은 버튼으로 로그인돼요.</p>
      </>
    );

  const { data: studio } = await supabase.from("studios").select("slug").maybeSingle();
  if (studio) redirect("/studio");
  const email = String(auth.claims.email ?? "");
  return (
    <>
      <form action={signOut} className="mb-10 flex flex-wrap items-center justify-between gap-x-4 rounded-2xl bg-tint px-5 py-3">
        <span className="min-w-0">
          <span className="block text-sm text-soft">로그인한 계정</span>
          <b className="break-all">{email}</b>
        </span>
        <button className="min-h-11 text-sm underline underline-offset-4">다른 계정 쓰기</button>
      </form>
      <JoinForm email={email} />
    </>
  );
}
