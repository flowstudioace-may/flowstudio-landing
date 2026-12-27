"use client";

import { useActionState } from "react";
import { CONTACT_EMAIL } from "@/lib/site";
import EmailField from "../../EmailField";
import { SUBMIT } from "../LoginFrame";
import { sendReset, type ForgotState } from "../actions";

const INITIAL: ForgotState = { message: "" };

export default function ForgotForm() {
  const [state, action, pending] = useActionState(sendReset, INITIAL);

  if (state.sentTo)
    return (
      <div role="status" className="rounded-2xl bg-tint p-5 leading-relaxed">
        <p className="font-bold break-all">{state.sentTo}</p>
        <p className="mt-2 text-sm">가입한 이메일이면 비밀번호를 다시 정하는 링크를 보냈어요. 메일의 링크는 지금 쓰는 이 브라우저에서 열어 주세요.</p>
        <p className="mt-2 text-sm text-soft">몇 분이 지나도 오지 않으면 스팸함과 이메일 주소를 확인해 주세요. 그래도 없으면 <a href={`mailto:${CONTACT_EMAIL}`} className="inline-block font-semibold underline underline-offset-4">{CONTACT_EMAIL}</a>로 알려 주세요.</p>
        {/* 화면을 새로 열어서 빈칸부터 다시 적게 해요 */}
        <button type="button" onClick={() => location.reload()} className="mt-1 min-h-11 text-sm font-semibold underline underline-offset-4">
          다른 이메일로 다시 받기
        </button>
      </div>
    );

  return (
    <form action={action} className="space-y-4">
      <EmailField name="email" label="이메일" username error={state.message} />
      <button disabled={pending} className={SUBMIT}>
        {pending ? "보내는 중…" : "링크 받기"}
      </button>
    </form>
  );
}
