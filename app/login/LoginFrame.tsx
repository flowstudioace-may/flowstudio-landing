import Link from "next/link";
import type { ReactNode } from "react";

/** 아이디 찾기, 비밀번호 찾기, 비밀번호 다시 정하기가 같이 쓰는 틀 */
export default function LoginFrame({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-soft">{note}</p>
        <div className="mt-8">{children}</div>
        <p className="mt-5 text-center text-sm">
          <Link href="/login" className="inline-block py-3 underline underline-offset-4">
            로그인으로 돌아가기
          </Link>
        </p>
      </div>
    </main>
  );
}

export const SUBMIT = "min-h-12 w-full rounded-full bg-accent-dark px-5 font-semibold text-white hover:bg-accent disabled:opacity-60";
