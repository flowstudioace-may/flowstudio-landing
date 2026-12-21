import Link from "next/link";
import type { WorkDays } from "@/lib/pricing";
import { signOut } from "../login/actions";
import WorkDaysForm from "./WorkDaysForm";
import { ClassList, QuoteList, type ClassRow, type QuoteFile, type QuoteRow } from "./lists";

export type Tab = "quotes" | "class" | "days";

/** 대시보드 화면. 자료는 page.tsx가 불러와요. null이면 불러오지 못한 거예요 */
export default function StudioView({
  tab,
  studioName,
  email,
  quotes,
  files,
  classes,
  days,
}: {
  tab: Tab;
  /** 연결된 스튜디오가 없으면 null */
  studioName: string | null;
  email: string;
  quotes: QuoteRow[] | null;
  files: Map<string, QuoteFile[]>;
  classes: ClassRow[] | null;
  days: WorkDays | null;
}) {
  const todo = {
    quotes: (quotes ?? []).filter((q) => q.needs_review && !q.reviewed_at).length,
    class: (classes ?? []).filter((c) => !c.contacted_at).length,
  };
  const tabs = [
    { id: "quotes" as const, label: "견적", href: "/studio", todo: todo.quotes, what: "확인 필요" },
    { id: "class" as const, label: "강의 신청", href: "/studio?tab=class", todo: todo.class, what: "연락 필요" },
    { id: "days" as const, label: "공수일", href: "/studio?tab=days", todo: 0, what: "" },
  ];
  const loaded = { quotes, class: classes, days }[tab];

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">대시보드</h1>
          <p className="mt-1 text-sm text-soft">{[studioName, email].filter(Boolean).join(" · ")}</p>
        </div>
        <form action={signOut}>
          <button className="min-h-11 rounded-full border border-line bg-raised px-4 text-sm hover:bg-tint">로그아웃</button>
        </form>
      </header>

      <nav aria-label="대시보드 메뉴" className="mt-8 flex gap-6 border-b border-line">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={t.href}
            aria-current={t.id === tab ? "page" : undefined}
            className={`-mb-px flex min-h-12 items-center gap-2 border-b-2 text-lg font-semibold ${
              t.id === tab ? "border-accent-dark" : "border-transparent text-soft hover:text-foreground"
            }`}
          >
            {t.label}
            {t.todo > 0 && (
              <span className="rounded-full bg-accent-dark px-2 py-0.5 text-sm text-white tabular-nums">
                {t.todo}
                <span className="sr-only">건 {t.what}</span>
              </span>
            )}
          </Link>
        ))}
      </nav>

      <div className="mt-6">
        {!studioName ? (
          <p className="rounded-2xl border border-line bg-raised p-5">이 계정에 연결된 스튜디오가 없어서 보여드릴 내용이 없어요.</p>
        ) : !loaded ? (
          <p role="alert" className="rounded-2xl border border-line bg-raised p-5 text-danger">
            불러오지 못했어요. 새로고침해 주세요.
          </p>
        ) : tab === "days" ? (
          <WorkDaysForm days={days!} />
        ) : (loaded as unknown[]).length === 0 ? (
          <p className="rounded-2xl border border-line bg-raised p-8 text-center text-soft">
            {tab === "class" ? "아직 들어온 강의 신청이 없어요." : "아직 들어온 견적이 없어요."}
          </p>
        ) : tab === "class" ? (
          <ClassList rows={classes!} />
        ) : (
          <QuoteList quotes={quotes!} files={files} />
        )}
      </div>
    </>
  );
}
