import Link from "next/link";
import { POSTS } from "@/lib/posts";
import { PROJECTS } from "@/lib/projects";
import type { Step } from "@/lib/count";
import { LANDINGS, landingLabel, utmLabel, type Landing } from "@/lib/utm";
import PromoLinks from "./PromoLinks";

export type CountRow = { step: Step; page: string; source: string; total: number };
export type Stats = { since: string | null; rows: CountRow[] };

export const PERIODS = [7, 30, 90];
const CARD = "rounded-2xl border border-line bg-raised p-5 sm:p-6";
const NO_LINK = "none";

const ALL_LANDINGS: Landing[] = [
  ...LANDINGS,
  ...PROJECTS.map((p) => ({ path: `/portfolio/${p.slug}`, campaign: "portfolio", content: p.slug, label: `포트폴리오: ${p.title}` })),
  ...POSTS.map((p) => ({ path: `/blog/${p.slug}`, campaign: "blog", content: p.slug, label: `블로그: ${p.title}` })),
];
const pageLabel = (path: string) => (path === "/join" ? "FAIRQUOTE 가입 화면" : (ALL_LANDINGS.find((l) => l.path === path)?.label ?? path));

/** 단계별로 얼마나 남는지. page가 없으면 어느 페이지에서든 세요 */
const FUNNELS: { title: string; steps: { label: string; step: Step; page?: string }[] }[] = [
  {
    title: "고객이 견적을 받기까지",
    steps: [
      { label: "사이트 방문", step: "visit" },
      { label: "견적 화면 열기", step: "view", page: "/quote" },
      { label: "질문에 답하기 시작", step: "quote_start" },
      { label: "견적서 받기", step: "quote_done" },
    ],
  },
  {
    title: "디자이너가 FAIRQUOTE에 가입하기까지",
    steps: [
      { label: "소개 페이지 열기", step: "view", page: "/beta" },
      { label: "가입 화면 열기", step: "view", page: "/join" },
      { label: "가입 완료", step: "join_done" },
    ],
  },
  ...LANDINGS.filter((l) => l.path.startsWith("/class")).map((l) => ({
    title: `${l.label} 신청까지`,
    steps: [
      { label: "클래스 페이지 열기", step: "view" as const, page: l.path },
      { label: "신청서 적기 시작", step: "class_start" as const, page: l.path },
      { label: "신청 완료", step: "class_done" as const, page: l.path },
    ],
  })),
  {
    title: "계약서 양식을 저장하기까지",
    steps: [
      { label: "양식 페이지 열기", step: "view", page: "/contract" },
      { label: "PDF 저장", step: "contract_pdf" },
    ],
  },
];

const sum = (rows: CountRow[], step: Step, page?: string) => rows.reduce((n, r) => (r.step === step && (page === undefined || r.page === page) ? n + r.total : n), 0);
const place = (source: string) => source.split("/").slice(0, 2).join("/") || NO_LINK;
const num = (n: number) => n.toLocaleString("ko-KR");

/** 운영자만 보는 방문 분석. stats가 null이면 아직 0014 SQL을 실행하지 않았거나 불러오지 못한 거예요 */
export default function StatsPanel({ stats, code, days, from }: { stats: Stats | null; code: string; days: number; from: string }) {
  const all = stats?.rows ?? [];
  const places = [...new Set(all.map((r) => place(r.source)))]
    .map((id) => ({ id, visits: sum(all.filter((r) => place(r.source) === id), "visit") }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 12);
  const picked = places.some((p) => p.id === from) ? from : "";
  const rows = picked ? all.filter((r) => place(r.source) === picked) : all;
  const href = (d: number, f: string) => `/studio?tab=stats&days=${d}${f ? `&from=${encodeURIComponent(f)}` : ""}`;

  const links = [...new Set(rows.map((r) => r.source))]
    .filter(Boolean)
    .map((source) => ({ source, mine: rows.filter((r) => r.source === source) }))
    .sort((a, b) => sum(b.mine, "visit") - sum(a.mine, "visit"))
    .slice(0, 30);
  const pages = [...new Set(rows.filter((r) => r.step === "view").map((r) => r.page))]
    .map((page) => ({ page, views: sum(rows, "view", page) }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 30);

  return (
    <div className="space-y-4">
      {!stats ? (
        <p role="alert" className={CARD}>
          방문 숫자를 불러오지 못했어요. 처음이라면 Supabase의 SQL Editor에서 <b>0014_site_counts.sql</b>을 먼저 실행해 주세요. 이미 실행했다면 새로고침해 주세요.{code && ` (오류 번호 ${code})`}
        </p>
      ) : (
        <>
          <section className="space-y-3">
            <Chips label="기간" items={PERIODS.map((d) => ({ href: href(d, picked), label: `최근 ${d}일`, on: d === days }))} />
            {places.some((p) => p.id !== NO_LINK) && (
              <Chips
                label="들어온 곳"
                items={[
                  { href: href(days, ""), label: "모두", on: !picked },
                  ...places.map((p) => ({ href: href(days, p.id), label: p.id === NO_LINK ? "홍보 링크 없이" : utmLabel(p.id), on: p.id === picked })),
                ]}
              />
            )}
            <p className="text-sm leading-relaxed text-soft">
              한 사람이 같은 페이지를 하루에 여러 번 열어도 한 번만 세요. 이 마이페이지를 연 브라우저는 세지 않아요.
              {stats.since && ` ${stats.since.replaceAll("-", ".")}부터 셌어요.`}
            </p>
          </section>

          {all.length === 0 ? (
            <p className={`${CARD} text-center text-soft`}>이 기간에 센 방문이 아직 없어요.</p>
          ) : (
            <>
              <section className={CARD}>
                <h2 className="text-xl font-bold">어디까지 갔는지</h2>
                <p className="mt-1 text-sm text-soft">퍼센트는 바로 앞 단계에서 넘어온 비율이에요.</p>
                <div className="mt-5 grid gap-x-10 gap-y-8 sm:grid-cols-2">
                  {FUNNELS.map((f) => (
                    <Funnel key={f.title} title={f.title} steps={f.steps.map((s) => ({ label: s.label, n: sum(rows, s.step, s.page) }))} />
                  ))}
                </div>
              </section>

              <section className={CARD}>
                <h2 className="text-xl font-bold">홍보 링크별 성과</h2>
                <p className="mt-1 text-sm text-soft">링크를 누른 뒤 30일 안에 한 일을 그 링크의 성과로 세요.</p>
                {links.length === 0 ? (
                  <p className="mt-4 text-soft">아직 홍보 링크로 들어온 방문이 없어요.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-line border-t border-line">
                    {links.map(({ source, mine }) => {
                      const results = [
                        ["견적", sum(mine, "quote_done")],
                        ["가입", sum(mine, "join_done")],
                        ["클래스 신청", sum(mine, "class_done")],
                        ["계약서 저장", sum(mine, "contract_pdf")],
                      ].filter(([, n]) => n);
                      return (
                        <li key={source} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                          <span className="min-w-0 break-words">
                            <b className="font-semibold">{utmLabel(source)}</b>
                            <span className="text-soft"> → {landingLabel(source, ALL_LANDINGS)}</span>
                          </span>
                          <span className="tabular-nums">
                            방문 <b>{num(sum(mine, "visit"))}</b>
                            {results.map(([label, n]) => (
                              <span key={label}>
                                {" · "}
                                {label} <b>{num(Number(n))}</b>
                              </span>
                            ))}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              <section className={CARD}>
                <h2 className="text-xl font-bold">페이지별 방문</h2>
                <ul className="mt-3 divide-y divide-line border-t border-line">
                  {pages.map((p) => (
                    <li key={p.page} className="flex items-baseline justify-between gap-6 py-3">
                      <span className="min-w-0 break-words">{pageLabel(p.page)}</span>
                      <b className="tabular-nums">{num(p.views)}</b>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </>
      )}

      <section className={CARD}>
        <h2 className="text-xl font-bold">홍보 링크 만들기</h2>
        <p className="mt-1 text-soft">같은 페이지가 열리지만, 어디서 왔는지 따로 셀 수 있어요. 올릴 곳에 맞는 링크를 복사해 주세요.</p>
        <PromoLinks landings={ALL_LANDINGS} />
      </section>
    </div>
  );
}

function Chips({ label, items }: { label: string; items: { href: string; label: string; on: boolean }[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          scroll={false}
          aria-current={i.on ? "true" : undefined}
          className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold ${i.on ? "border-accent-dark bg-accent-dark text-white" : "border-line bg-raised hover:bg-tint"}`}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}

/** 단계마다 막대 하나. 길이는 가장 큰 단계와 견준 크기예요 */
function Funnel({ title, steps }: { title: string; steps: { label: string; n: number }[] }) {
  const most = Math.max(...steps.map((s) => s.n));
  return (
    <div>
      <h3 className="font-bold">{title}</h3>
      {most === 0 ? (
        <p className="mt-2 text-soft">아직 없어요.</p>
      ) : (
        <ol className="mt-3 space-y-3">
          {steps.map((s, i) => {
            const before = i > 0 ? steps[i - 1].n : 0;
            return (
              <li key={s.label}>
                <p className="flex items-baseline justify-between gap-3 text-sm">
                  <span>{s.label}</span>
                  <span className="shrink-0 tabular-nums">
                    {before > 0 && <span className="mr-2 text-soft">{Math.round((s.n / before) * 100)}%</span>}
                    <b className="text-base">{num(s.n)}</b>
                  </span>
                </p>
                <span aria-hidden className="mt-1 block h-2 rounded-r bg-tint">
                  <span className="block h-full rounded-r bg-accent-dark" style={{ width: `${(s.n / most) * 100}%` }} />
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
