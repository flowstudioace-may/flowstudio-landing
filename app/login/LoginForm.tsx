"use client";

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
        className="mt-2 rounded-full border border-line px-5 py-3 text-sm font-semibold hover:bg-tint disabled:opacity-60"
      >
        {pending ? "확인 중…" : "로그인"}
      </button>
    </form>
  );
}
