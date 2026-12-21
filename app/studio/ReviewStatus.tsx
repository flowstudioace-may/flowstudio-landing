"use client";

import { useActionState } from "react";
import { setReviewed, type ReviewState } from "./actions";

/** 견적함의 상태 칸. 확인이 필요한 견적은 버튼으로 확인 완료로 바꿔요 */
export default function ReviewStatus({ quoteId, name, reviewed }: { quoteId: string; name: string; reviewed: boolean }) {
  const [state, action, pending] = useActionState<ReviewState>(() => setReviewed(quoteId, !reviewed), { message: "" });

  return (
    <form action={action} className="flex flex-col items-end gap-2">
      {reviewed ? (
        <span className="text-xs text-soft">✓ 확인 완료</span>
      ) : (
        <span className="rounded-full bg-accent/15 px-2.5 py-1 text-xs whitespace-nowrap">확인 필요</span>
      )}
      <button
        disabled={pending}
        aria-label={`${name} 견적 ${reviewed ? "확인 필요로 되돌리기" : "확인 완료로 바꾸기"}`}
        className={
          reviewed
            ? "min-h-8 text-xs text-soft underline underline-offset-4 hover:text-foreground disabled:opacity-60"
            : "min-h-9 rounded-full border border-line px-3 text-xs whitespace-nowrap hover:bg-tint disabled:opacity-60"
        }
      >
        {pending ? "저장 중…" : reviewed ? "되돌리기" : "완료로 바꾸기"}
      </button>
      {state.message && (
        <p role="alert" className="max-w-40 text-xs text-danger">
          {state.message}
        </p>
      )}
    </form>
  );
}
