"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import Field, { INPUT } from "../../join/Field";
import PrivacyLink from "../../PrivacyLink";
import { SUBMIT } from "../LoginFrame";
import { findId, type FindState } from "../actions";

const INITIAL: FindState = { message: "" };

export default function FindIdForm() {
  const [state, action, pending] = useActionState(findId, INITIAL);
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");

  if (state.email)
    return (
      <div role="status" className="rounded-2xl bg-tint p-5">
        <p className="text-sm text-soft">가입한 이메일</p>
        <p className="mt-1 text-lg font-bold break-all">{state.email}</p>
        <p className="mt-3 text-sm">
          비밀번호도 잊었다면{" "}
          <Link href="/login/forgot" className="inline-block py-2 font-semibold underline underline-offset-4">
            비밀번호 찾기
          </Link>
        </p>
      </div>
    );

  return (
    <form action={action} className="space-y-4">
      <Field name="slug" label="견적 주소" note="고객에게 보내던 링크를 그대로 붙여넣어도 돼요.">
        {(a) => <input {...a} name="slug" required maxLength={200} placeholder="my-studio" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={slug} onChange={(e) => setSlug(e.target.value)} className={INPUT} />}
      </Field>
      <Field name="designer_name" label="디자이너 이름" note="챗봇 인사말에 나오는 이름이에요.">
        {(a) => <input {...a} name="designer_name" required maxLength={30} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={INPUT} />}
      </Field>
      {state.message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {state.message}
        </p>
      )}
      <button disabled={pending} className={SUBMIT}>
        {pending ? "찾는 중…" : "아이디 찾기"}
      </button>
      <p className="text-sm text-soft">
        주소도 기억나지 않으면 <PrivacyLink className="underline underline-offset-4 hover:text-foreground" />에 있는 이메일로 문의해 주세요.
      </p>
    </form>
  );
}
