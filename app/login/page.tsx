import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "디자이너 로그인",
  robots: { index: false, follow: false },
};

/** [S7] 디자이너(운영자) 로그인. 고객은 로그인하지 않아요. */
export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24">
      <div className="w-full max-w-sm">
        <p className="text-xs tracking-[0.2em] text-soft">FLOW STUDIO</p>
        <h1 className="mt-1 text-2xl font-bold">디자이너 로그인</h1>
        <p className="mt-2 text-sm leading-relaxed text-soft">
          로그인하면 마이페이지에서 내 링크와 받은 견적을 볼 수 있어요. 고객은 로그인하지 않아요.
        </p>
        <div className="mt-8">
          <LoginForm />
        </div>
        <p className="mt-5 text-center text-sm text-soft">
          아직 계정이 없다면{" "}
          <Link href="/join" className="inline-block py-2 font-semibold text-foreground underline underline-offset-4">
            가입하기
          </Link>
        </p>
      </div>
    </main>
  );
}
