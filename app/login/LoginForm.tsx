"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "./actions";

const INITIAL: LoginState = { message: "" };
const INPUT =
  "rounded-xl border border-line bg-transparent px-4 py-3 text-[15px] outline-none focus:border-accent";

export default function LoginForm() {
  const [state, action, pending] = useActionState(signIn, INITIAL);

  return (
    <form action={action} className="flex flex-col gap-3">
      <label htmlFor="email" className="text-sm text-soft">
        이메일
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="name@example.com"
        className={INPUT}
      />
      <label htmlFor="password" className="mt-2 text-sm text-soft">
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
        <p role="alert" className="text-sm text-red-400">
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
    </form>
  );
}
