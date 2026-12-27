import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GOOGLE_LOGIN } from "@/lib/site";
import GoogleButton from "../GoogleButton";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "디자이너 로그인",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ error?: string | string[] }>;

/** [S7] 디자이너 로그인. 고객은 로그인하지 않아요. */
export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24">
      <div className="w-full max-w-sm">
        <p className="text-xs tracking-[0.2em] text-soft">FLOW STUDIO</p>
        <h1 className="mt-1 text-2xl font-bold">디자이너 로그인</h1>
        <p className="mt-2 text-sm leading-relaxed text-soft">
          로그인하면 마이페이지에서 내 링크와 받은 견적을 볼 수 있어요. 고객은 로그인하지 않아요.
        </p>
        {GOOGLE_LOGIN ? <GoogleLogin searchParams={searchParams} /> : <EmailLogin />}
      </div>
    </main>
  );
}

function EmailLogin() {
  return (
    <>
      <div className="mt-8">
        <LoginForm />
      </div>
      <p className="mt-5 text-center text-sm text-soft">
        아직 계정이 없다면{" "}
        <Link href="/join" className="inline-block py-2 font-semibold text-foreground underline underline-offset-4">
          가입하기
        </Link>
      </p>
    </>
  );
}

function GoogleLogin({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <div className="mt-8">
        <GoogleButton label="Google로 계속하기" />
      </div>
      <Suspense>
        <Failed searchParams={searchParams} />
      </Suspense>
      <p className="mt-3 text-center text-sm text-soft">처음이면 가입으로 이어져요.</p>
      <details className="mt-8 border-t border-line pt-2">
        <summary className="min-h-11 cursor-pointer py-3 text-sm text-soft hover:text-foreground">예전에 이메일로 가입했어요</summary>
        <div className="pt-3">
          <LoginForm />
        </div>
      </details>
    </>
  );
}

async function Failed({ searchParams }: { searchParams: SearchParams }) {
  if ((await searchParams).error !== "google") return null;
  return (
    <p role="alert" className="mt-3 text-sm text-danger">
      Google 로그인을 마치지 못했어요. 다시 눌러 주세요.
    </p>
  );
}
