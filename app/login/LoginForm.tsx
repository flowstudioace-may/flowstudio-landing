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
        className="mt-2 min-h-12 rounded-full bg-accent-dark px-5 font-semibold text-white hover:bg-accent disabled:opacity-60"
      >
        {pending ? "확인 중…" : "로그인"}
      </button>
      <Link href="/login/forgot" className="self-center px-3 py-3 text-sm text-soft underline underline-offset-4 hover:text-foreground">
        비밀번호 찾기
      </Link>
    </form>
  );
}
