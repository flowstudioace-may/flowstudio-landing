import { redirect } from "next/navigation";
import { GOOGLE_LOGIN } from "@/lib/site";
import type { Metadata } from "next";
import { Suspense } from "react";
import LoginFrame from "../LoginFrame";
import ResetForm, { Expired } from "./ResetForm";

export const metadata: Metadata = { title: "비밀번호 다시 정하기", robots: { index: false, follow: false }, referrer: "no-referrer" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** 비밀번호 찾기 메일의 링크로 들어오는 화면 */
export default function ResetPage({ searchParams }: { searchParams: SearchParams }) {
  // Google 로그인만 쓸 때는 비밀번호 화면이 필요 없어요
  if (GOOGLE_LOGIN) redirect("/login");
  return (
    <LoginFrame title="비밀번호 다시 정하기" note="앞으로 로그인할 때 쓸 새 비밀번호를 적어 주세요.">
      <Suspense fallback={<p className="text-soft">링크를 확인하는 중이에요…</p>}>
        <Reset searchParams={searchParams} />
      </Suspense>
    </LoginFrame>
  );
}

async function Reset({ searchParams }: { searchParams: SearchParams }) {
  const { code, token_hash } = await searchParams;
  const text = (v: unknown) => (typeof v === "string" ? v : "");
  if (!text(code) && !text(token_hash)) return <Expired />;
  return <ResetForm code={text(code)} tokenHash={text(token_hash)} />;
}
