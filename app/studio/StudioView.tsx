import Link from "next/link";
import { DAY_RATE, type WorkDays } from "@/lib/pricing";
import { BETA_QUOTES, FLOW_SLUG, quoteBase } from "@/lib/studio";
import { signOut } from "../login/actions";
import BetaPanel, { type BetaRow, type InviteRow } from "./BetaPanel";
import CopyLink from "./CopyLink";
import SettingsForm, { type Settings } from "./SettingsForm";
import WorkDaysForm from "./WorkDaysForm";
import { ClassList, QuoteList, type ClassRow, type QuoteFile, type QuoteRow } from "./lists";

export type Tab = "quotes" | "class" | "days" | "settings" | "beta";

/** 대시보드 화면. 자료는 page.tsx가 불러와요. null이면 불러오지 못한 거예요 */
export default function StudioView({
  tab,
  studio,
  email,
  quotes,
  files,
  classes,
  days,
  beta,
}: {
  tab: Tab;
  /** 연결된 스튜디오가 없으면 null */
  studio: Settings | null;
  email: string;
  quotes: QuoteRow[] | null;
  files: Map<string, QuoteFile[]>;
  classes: ClassRow[] | null;
  days: WorkDays | null;
  /** 초대와 Beta 현황. FLOW STUDIO만 봐요 */
  beta: { invites: InviteRow[]; studios: BetaRow[] } | null;
}) {
  const isFlow = studio?.slug === FLOW_SLUG;
  const todo = {
    quotes: (quotes ?? []).filter((q) => q.needs_review && !q.reviewed_at).length,
    class: (classes ?? []).filter((c) => !c.contacted_at).length,
  };
  const tabs = [
    { id: "quotes" as const, label: "견적", href: "/studio", todo: todo.quotes, what: "확인 필요" },
    isFlow && { id: "class" as const, label: "강의 신청", href: "/studio?tab=class", todo: todo.class, what: "연락 필요" },
    { id: "days" as const, label: "공수일", href: "/studio?tab=days", todo: 0, what: "" },
    studio && !isFlow && { id: "settings" as const, label: "설정", href: "/studio?tab=settings", todo: 0, what: "" },
    isFlow && { id: "beta" as const, label: "초대", href: "/studio?tab=beta", todo: 0, what: "" },
  ].filter((t) => t !== null && t !== false);
  const loaded = { quotes, class: classes, days, settings: studio, beta }[tab];
  const rates = !isFlow && studio?.rate_small && studio.rate_large ? { small: studio.rate_small, large: studio.rate_large } : DAY_RATE;

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">대시보드</h1>
          <p className="mt-1 text-sm text-soft">{[studio?.name, email].filter(Boolean).join(" · ")}</p>
        </div>
        <form action={signOut}>
          <button className="min-h-11 rounded-full border border-line bg-raised px-4 text-sm hover:bg-tint">로그아웃</button>
        </form>
      </header>

      {studio && !isFlow && (
        <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-tint p-5">
          <div className="min-w-0">
            <h2 className="font-bold">내 견적 페이지</h2>
            <a href={`/s/${studio.slug}`} target="_blank" className="inline-flex min-h-11 items-center break-all text-accent-dark underline underline-offset-4">
              /s/{studio.slug}
            </a>
            {studio.quotes_left !== null && (
              <p className="text-sm">
                {studio.quotes_left > 0
                  ? `Beta로 견적을 ${studio.quotes_left}건 더 받을 수 있어요. 직접 시험해 본 견적도 세요.`
                  : `Beta 견적 ${BETA_QUOTES}건을 모두 받았어요. 새 견적은 더 받지 않고, 받은 견적은 계속 볼 수 있어요.`}
              </p>
            )}
          </div>
          <CopyLink path={`/s/${studio.slug}`} label="링크 복사" />
        </section>
      )}

      <nav aria-label="대시보드 메뉴" className="mt-8 flex gap-5 border-b border-line">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={t.href}
            aria-current={t.id === tab ? "page" : undefined}
            className={`-mb-px flex min-h-12 whitespace-nowrap items-center gap-2 border-b-2 text-lg font-semibold ${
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
        {!studio ? (
          <p className="rounded-2xl border border-line bg-raised p-5">이 계정에 연결된 스튜디오가 없어서 보여드릴 내용이 없어요.</p>
        ) : !loaded ? (
          <p role="alert" className="rounded-2xl border border-line bg-raised p-5 text-danger">
            불러오지 못했어요. 새로고침해 주세요.
          </p>
        ) : tab === "days" ? (
          <WorkDaysForm days={days!} rates={rates} />
        ) : tab === "settings" ? (
          <SettingsForm settings={studio} />
        ) : tab === "beta" ? (
          <BetaPanel {...beta!} />
        ) : (loaded as unknown[]).length === 0 ? (
          <p className="rounded-2xl border border-line bg-raised p-8 text-center text-soft">
            {tab === "class" ? "아직 들어온 강의 신청이 없어요." : isFlow ? "아직 들어온 견적이 없어요." : "아직 들어온 견적이 없어요. 설정을 마치고 위의 링크를 고객에게 보내 보세요."}
          </p>
        ) : tab === "class" ? (
          <ClassList rows={classes!} />
        ) : (
          <QuoteList base={quoteBase(studio.slug)} quotes={quotes!} files={files} />
        )}
      </div>
    </>
  );
}
