import type { Metadata } from "next";
import Link from "next/link";
import JoinForm from "./JoinForm";

export const metadata: Metadata = {
  title: "FAIRQUOTE Beta 가입",
  description: "내 단가와 로고로 견적 챗봇을 만들어요.",
  robots: { index: false, follow: false },
};

/** [S14] 디자이너 가입. 링크를 받은 사람이면 누구나 할 수 있어요 (decisions.md D39) */
export default function JoinPage() {
  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-4 py-16">
      <h1 className="text-3xl font-bold">내 AI 견적 파트너 만들기</h1>
      <p className="mt-3 leading-relaxed text-soft">
        하루 단가를 넣으면 고객의 질문에 답하고 견적서를 보여주는 페이지가 생겨요. 지금은 무료 Beta예요.
      </p>
      <p className="mt-2 text-sm text-soft">
        이미 가입했다면{" "}
        <Link href="/login" className="inline-block py-2 underline underline-offset-4 hover:text-foreground">
          로그인
        </Link>
        해 주세요.
      </p>
      <div className="mt-10">
        <JoinForm />
      </div>
    </main>
  );
}
