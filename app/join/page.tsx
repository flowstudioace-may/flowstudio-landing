import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import JoinForm from "./JoinForm";

export const metadata: Metadata = {
  title: "디자이너 Beta 가입",
  description: "내 단가와 로고로 견적 챗봇을 만들어요. 초대 코드가 있어야 가입할 수 있어요.",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ code?: string | string[] }>;

/** [S14] 초대받은 디자이너의 가입 */
export default function JoinPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-4 py-16">
      <h1 className="text-3xl font-bold">내 견적 챗봇 만들기</h1>
      <p className="mt-3 leading-relaxed text-soft">
        하루 단가를 넣으면 고객의 질문에 답하고 견적서를 보여주는 페이지가 생겨요. 지금은 초대 코드를 받은 디자이너만 쓸 수 있는 무료 Beta예요.
      </p>
      <p className="mt-2 text-sm text-soft">
        이미 가입했다면{" "}
        <Link href="/login" className="inline-block py-2 underline underline-offset-4 hover:text-foreground">
          로그인
        </Link>
        해 주세요.
      </p>
      <div className="mt-10">
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function Form({ searchParams }: { searchParams: SearchParams }) {
  const { code } = await searchParams;
  return <JoinForm code={typeof code === "string" ? code.slice(0, 20) : ""} />;
}
