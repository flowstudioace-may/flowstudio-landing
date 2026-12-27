"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { passwordError } from "@/lib/join";
import PasswordFields from "../../join/PasswordFields";
import { SUBMIT } from "../LoginFrame";
import { resetPassword, type ResetState } from "../actions";

const INITIAL: ResetState = { message: "" };

export function Expired() {
  return (
    <div role="alert" className="rounded-2xl bg-tint p-5 leading-relaxed">
      <p className="font-bold">이 링크는 쓸 수 없어요</p>
      <p className="mt-2 text-sm">시간이 지났거나, 이미 썼거나, 링크를 요청한 곳과 다른 브라우저에서 열었어요.</p>
      <Link href="/login/forgot" className="mt-2 inline-block py-2 text-sm font-semibold underline underline-offset-4">
        링크 다시 받기
      </Link>
    </div>
  );
}

export default function ResetForm({ code, tokenHash }: { code: string; tokenHash: string }) {
  const [state, action, pending] = useActionState(resetPassword, INITIAL);
  const [first, setFirst] = useState("");
  const [again, setAgain] = useState("");
  /** 다 적고 나간 칸만 틀렸다고 알려줘요 */
  const [left, setLeft] = useState({ password: false, password_again: false });

  if (state.expired) return <Expired />;

  const wrong = passwordError(first);
  const differs = first !== again;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="code" value={code} />
      <input type="hidden" name="token_hash" value={tokenHash} />
      <PasswordFields
        first={first}
        again={again}
        errors={{
          first: left.password && first ? wrong || undefined : undefined,
          again: left.password_again && again && differs ? "비밀번호가 서로 달라요. 똑같이 적어 주세요." : undefined,
        }}
        onFirst={setFirst}
        onAgain={setAgain}
        onLeave={(k) => setLeft((old) => ({ ...old, [k]: true }))}
      />
      {state.message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {state.message}
        </p>
      )}
      <button disabled={pending || Boolean(wrong) || differs} className={SUBMIT}>
        {pending ? "바꾸는 중…" : "비밀번호 바꾸고 로그인"}
      </button>
    </form>
  );
}
