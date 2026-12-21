"use client";

import { useActionState } from "react";
import CopyLink from "./CopyLink";
import { createInvite, deleteInvite, type StatusState } from "./actions";

export type InviteRow = { code: string; memo: string; created_at: string; used_at: string | null; studio_slug: string | null };
export type BetaRow = { slug: string; name: string; joined_at: string; share_stats: boolean; starts: number; quotes: number; quotes_left: number | null };

const day = (at: string) => new Date(at).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric" });
const CARD = "rounded-2xl border border-line bg-raised p-5 sm:p-6";

/** 운영자(FLOW STUDIO)만 보는 초대와 Beta 현황 */
export default function BetaPanel({ invites, studios }: { invites: InviteRow[]; studios: BetaRow[] }) {
  const [state, create, pending] = useActionState<StatusState, FormData>(createInvite, { message: "" });
  const open = invites.filter((i) => !i.used_at);

  return (
    <div className="space-y-4">
      <section className={CARD}>
        <h2 className="text-xl font-bold">초대하기</h2>
        <p className="mt-1 text-soft">코드 하나로 한 명만 가입할 수 있어요. 초대 링크를 복사해서 디자이너에게 보내 주세요.</p>
        <form action={create} className="mt-4 flex flex-wrap gap-2">
          <input
            name="memo"
            maxLength={60}
            aria-label="누구에게 줄 코드인지"
            placeholder="누구에게 줄 코드인지 (나만 봐요)"
            className="min-h-12 min-w-0 flex-1 basis-60 rounded-xl border border-line bg-background px-4 text-base outline-none focus:border-accent"
          />
          <button disabled={pending} className="min-h-12 rounded-full bg-accent-dark px-6 font-semibold text-white hover:bg-accent disabled:opacity-60">
            {pending ? "만드는 중…" : "초대 코드 만들기"}
          </button>
        </form>
        {state.message && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {state.message}
          </p>
        )}
        {open.length > 0 && (
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {open.map((i) => (
              <Invite key={i.code} invite={i} />
            ))}
          </ul>
        )}
      </section>

      <section className={CARD}>
        <h2 className="text-xl font-bold">가입한 디자이너 {studios.length}명</h2>
        <p className="mt-1 text-soft">견적 숫자만 보여요. 다른 디자이너의 고객 정보는 여기에 나오지 않아요.</p>
        {studios.length > 0 && (
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {studios.map((s) => (
              <li key={s.slug} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3">
                <div className="min-w-0">
                  <a href={`/s/${s.slug}`} target="_blank" className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline">
                    {s.name}
                  </a>
                  <p className="text-sm text-soft">
                    {day(s.joined_at)} 가입 · 시세 통계 {s.share_stats ? "동의" : "동의 안 함"}
                  </p>
                </div>
                <p className="tabular-nums">
                  시작 {s.starts}번 → 견적 <b>{s.quotes}건</b>
                  {s.quotes_left !== null && <span className="text-soft"> · {s.quotes_left}건 남음</span>}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Invite({ invite: i }: { invite: InviteRow }) {
  const [state, remove, pending] = useActionState<StatusState>(() => deleteInvite(i.code), { message: "" });
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
      <div>
        <p className="font-mono font-semibold tracking-wider">{i.code}</p>
        <p className="text-sm text-soft">{[i.memo, `${day(i.created_at)} 만듦`].filter(Boolean).join(" · ")}</p>
      </div>
      <form action={remove} className="flex flex-wrap items-center gap-1">
        <CopyLink path={`/join?code=${i.code}`} label="초대 링크 복사" />
        <button disabled={pending} aria-label={`${i.code} 코드 지우기`} className="min-h-11 px-3 text-sm text-soft underline underline-offset-4 hover:text-foreground">
          지우기
        </button>
        {state.message && (
          <p role="alert" className="w-full text-sm text-danger">
            {state.message}
          </p>
        )}
      </form>
    </li>
  );
}
