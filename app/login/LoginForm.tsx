"use client";

import Link from "next/link";
import { useActionState } from "react";
import EmailField from "../EmailField";
import { signIn, type LoginState } from "./actions";

const INITIAL: LoginState = { message: "" };
const INPUT =
  "min-h-12 rounded-xl border border-line bg-raised px-4 text-base outline-none focus:border-accent";

export default function LoginForm() {
  const [state, action, pending] = useActionState(signIn, INITIAL);

  return (
    <form action={action} className="flex flex-col gap-3">
      <EmailField name="email" label="이메일" username />
      <label htmlFor="password" className="mt-2 font-semibold">
        비밀번호
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        className={INPUT}
      />
      {state.message && (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "확인 중…" : "로그인"}
      </button>
      <p className="flex items-center justify-center gap-2 text-sm text-soft">
        <Link href="/login/find-id" className="px-2 py-3 underline underline-offset-4 hover:text-foreground">
          아이디 찾기
        </Link>
        <span aria-hidden>·</span>
        <Link href="/login/forgot" className="px-2 py-3 underline underline-offset-4 hover:text-foreground">
          비밀번호 찾기
        </Link>
      </p>
    </form>
  );
}
