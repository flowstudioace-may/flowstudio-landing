"use client";

import { useActionState } from "react";
import type { StatusState } from "./actions";

/** 처리 상태와 바꾸는 버튼. 견적(확인 완료)과 강의 신청(연락 완료)이 같이 써요 */
export default function StatusButton({
  name,
  done,
  todoLabel,
  doneLabel,
  action,
}: {
  name: string;
  done: boolean;
  /** 예: "확인 필요" */
  todoLabel: string;
  /** 예: "확인 완료" */
  doneLabel: string;
  action: () => Promise<StatusState>;
}) {
  const [state, submit, pending] = useActionState<StatusState>(action, { message: "" });

  return (
    <form action={submit} className="flex flex-wrap items-center gap-2 sm:justify-end">
      <span
        className={`rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap ${
          done ? "bg-background text-soft" : "bg-tint text-accent-dark"
        }`}
      >
        {done ? `✓ ${doneLabel}` : todoLabel}
      </span>
      <button
        disabled={pending}
        aria-label={`${name}: ${done ? `${todoLabel}로 되돌리기` : `${doneLabel}로 바꾸기`}`}
        className={`min-h-11 text-sm whitespace-nowrap disabled:opacity-60 ${
          done
            ? "px-2 text-soft underline underline-offset-4 hover:text-foreground"
            : "rounded-full bg-accent-dark px-4 font-semibold text-white hover:bg-accent"
        }`}
      >
        {pending ? "저장 중…" : done ? "되돌리기" : "완료로 바꾸기"}
      </button>
      {state.message && (
        <p role="alert" className="w-full text-sm text-danger sm:text-right">
          {state.message}
        </p>
      )}
    </form>
  );
}
