"use client";

import { useState } from "react";
import { PASSWORD_RULE, passwordError } from "@/lib/join";
import Field, { INPUT } from "./Field";

type Props = { first: string; again: string; errors: { first?: string; again?: string }; onFirst: (v: string) => void; onAgain: (v: string) => void; onLeave: (field: "password" | "password_again") => void };

/** 비밀번호를 두 번 적어서 잘못 친 글자를 막아요. 보기를 누르면 적은 글자를 확인할 수 있어요 */
export default function PasswordFields({ first, again, errors, onFirst, onAgain, onLeave }: Props) {
  const [shown, setShown] = useState(false);
  const type = shown ? "text" : "password";
  const good = !passwordError(first);

  return (
    <>
      <Field name="password" label="비밀번호" error={errors.first} note={good ? "✓ 쓸 수 있는 비밀번호예요." : PASSWORD_RULE} good={good} onLeave={() => onLeave("password")}>
        {(a11y) => (
          <span className="relative block">
            <input {...a11y} name="password" type={type} autoComplete="new-password" autoCapitalize="none" spellCheck={false} value={first} onChange={(e) => onFirst(e.target.value)} className={`${INPUT} pr-18`} />
            <button type="button" aria-pressed={shown} aria-label="비밀번호 보기" onClick={() => setShown(!shown)} className="absolute inset-y-0 right-1 mt-1.5 px-3 text-sm font-semibold text-soft hover:text-foreground">
              {shown ? "숨기기" : "보기"}
            </button>
          </span>
        )}
      </Field>
      <Field name="password_again" label="비밀번호 확인" error={errors.again} note={again && first === again ? "✓ 비밀번호가 같아요." : "한 번 더 적어 주세요."} good={Boolean(again) && first === again} onLeave={() => onLeave("password_again")}>
        {(a11y) => (
          <input {...a11y} name="password_again" type={type} autoComplete="new-password" autoCapitalize="none" spellCheck={false} value={again} onChange={(e) => onAgain(e.target.value)} className={INPUT} />
        )}
      </Field>
    </>
  );
}
