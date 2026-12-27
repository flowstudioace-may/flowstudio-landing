import Link from "next/link";
import type { ReactNode } from "react";
import { countFiles, type PhotoKind } from "@/lib/photos";
import { calculateQuote, formatWon, type Answers } from "@/lib/pricing";
import { activeQuestions, answerLabel } from "@/lib/questions";
import { utmLabel } from "@/lib/utm";
import StatusButton from "./StatusButton";
import { setContacted, setReviewed } from "./actions";

export type QuoteRow = {
  id: string;
  client_name: string;
  client_email: string;
  answers: Answers;
  total: number;
  needs_review: boolean;
  reviewed_at: string | null;
  created_at: string;
};
export type QuoteFile = { url: string; kind: PhotoKind };

export type ClassRow = {
  id: string;
  course: string;
  name: string;
  phone: string;
  days: string[];
  contacted_at: string | null;
  created_at: string;
};

const SERVICE_LABEL: Record<string, string> = {
  branding: "브랜딩",
  web: "웹사이트",
  app: "앱",
  detail: "상세페이지",
  print: "인쇄·패키지",
  etc: "기타",
};

/** 카드 위쪽이나 의뢰서 칸에 따로 보여줘서, 답변 목록에서는 빼는 질문 */
const SHOWN_ELSEWHERE = ["client_name", "email", "phone", "service_types", "request_note", "rfp_more"];

/** "12월 21일 (월) 오후 5:03" */
const when = (at: string) =>
  new Date(at).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  });

const LINK = "inline-flex min-h-11 items-center underline-offset-4 hover:underline";

/** 한 건. 왼쪽은 누구의 무엇인지, 오른쪽은 금액과 상태 */
function Card({ at, title, sub, side, children }: { at: string; title: ReactNode; sub: ReactNode; side: ReactNode; children?: ReactNode }) {
  return (
    <li className="rounded-2xl border border-line bg-raised p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-soft">{when(at)}</p>
          <h2 className="mt-1 text-xl font-bold break-words">{title}</h2>
          <div className="mt-1 text-base break-words">{sub}</div>
        </div>
        <div className="shrink-0 space-y-2 sm:text-right">{side}</div>
      </div>
      {children}
    </li>
  );
}

const Phone = ({ value }: { value: string }) => (
  <a href={`tel:${value.replace(/[^\d+]/g, "")}`} className={LINK}>
    {value}
  </a>
);

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h3 className="mb-2 text-sm font-bold text-soft">{title}</h3>
    {children}
  </section>
);

export function QuoteList({ base, quotes, files }: { base: string; quotes: QuoteRow[]; files: Map<string, QuoteFile[]> }) {
  return (
    <ul className="space-y-3">
      {quotes.map((q) => {
        const a = q.answers;
        const services = [a.service_types ?? []].flat().map((s) => SERVICE_LABEL[s] ?? s);
        const note = [a.request_note, a.rfp_more && `[추가 답변]\n${a.rfp_more}`].filter(Boolean).join("\n\n");
        const rows = activeQuestions(a).filter((x) => a[x.id]?.length && !SHOWN_ELSEWHERE.includes(x.id));
        const pics = files.get(q.id) ?? [];
        const { reviewReasons, noPrice } = calculateQuote(a);
        const summary = [
          reviewReasons.length > 0 && `확인할 부분 ${reviewReasons.length}개`,
          note && "의뢰서",
          countFiles(pics),
        ].filter(Boolean);

        return (
          <Card
            key={q.id}
            at={q.created_at}
            title={q.client_name}
            sub={
              <>
                <p>{services.join(", ") || "작업 미정"}</p>
                {typeof a.utm === "string" && <p className="text-sm text-soft">{utmLabel(a.utm)}에서 왔어요</p>}
                <p className="flex flex-wrap gap-x-4 text-soft">
                  {a.phone && <Phone value={String(a.phone)} />}
                  <a href={`mailto:${q.client_email}`} className={`${LINK} break-all`}>
                    {q.client_email}
                  </a>
                </p>
              </>
            }
            side={
              <>
                <p className="text-xl font-bold tabular-nums">{noPrice ? "별도 견적" : formatWon(q.total)}</p>
                {q.needs_review ? (
                  <StatusButton
                    name={`${q.client_name} 견적`}
                    done={Boolean(q.reviewed_at)}
                    todoLabel="확인 필요"
                    doneLabel="확인 완료"
                    action={setReviewed.bind(null, q.id, !q.reviewed_at)}
                  />
                ) : (
                  <p className="text-sm text-soft">바로 확정 가능</p>
                )}
              </>
            }
          >
            <div className="mt-3 border-t border-line pt-1">
              <div className="float-right flex gap-5 font-semibold text-accent-dark">
                <Link href={`${base}${q.id}`} target="_blank" className={LINK}>
                  견적서 열기
                </Link>
                <Link href={`/studio/contract/${q.id}`} className={LINK}>
                  계약서 쓰기
                </Link>
              </div>
              <details>
                <summary className="min-h-11 cursor-pointer py-2.5 font-semibold">
                  자세히 보기
                  {summary.length > 0 && <span className="ml-2 text-sm font-normal text-soft">{summary.join(" · ")}</span>}
                </summary>
                <div className="clear-both space-y-6 pt-3 pb-1">
                  {reviewReasons.length > 0 && (
                    <Block title="확인할 부분">
                      <ul className="list-disc space-y-1 rounded-xl bg-tint py-4 pr-4 pl-9">
                        {reviewReasons.map((r) => (
                          <li key={r}>{r}</li>
                        ))}
                      </ul>
                    </Block>
                  )}
                  {pics.length > 0 && (
                    <Block title="레퍼런스">
                      <div className="flex flex-wrap gap-2">
                        {pics.map(({ url, kind }, i) => (
                          <a key={url} href={url} target="_blank" rel="noreferrer">
                            {kind === "pdf" ? (
                              <span className="grid size-24 place-items-center rounded-xl bg-tint text-sm font-bold">PDF {i + 1}</span>
                            ) : (
                              /* eslint-disable-next-line @next/next/no-img-element -- 1시간만 열리는 비공개 주소라 이미지 최적화를 거치지 않아요 */
                              <img src={url} alt={`레퍼런스 사진 ${i + 1}`} loading="lazy" className="size-24 rounded-xl object-cover" />
                            )}
                          </a>
                        ))}
                      </div>
                    </Block>
                  )}
                  {rows.length > 0 && (
                    <Block title="답변">
                      <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[9rem_1fr] sm:gap-y-2">
                        {rows.map((x) => (
                          <div key={x.id} className="contents">
                            <dt className="text-soft">{x.summaryLabel}</dt>
                            <dd className="mb-2 break-words sm:mb-0">{answerLabel(x, a[x.id])}</dd>
                          </div>
                        ))}
                      </dl>
                    </Block>
                  )}
                  {note && (
                    <Block title="의뢰서">
                      <p tabIndex={0} className="max-h-96 overflow-y-auto rounded-xl bg-background p-4 leading-relaxed break-words whitespace-pre-wrap">
                        {note}
                      </p>
                    </Block>
                  )}
                </div>
              </details>
            </div>
          </Card>
        );
      })}
    </ul>
  );
}

export function ClassList({ rows }: { rows: ClassRow[] }) {
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <Card
          key={r.id}
          at={r.created_at}
          title={r.name}
          sub={
            <>
              <p>{r.course}</p>
              {r.days.length > 0 && <p className="mt-1 text-soft">가능한 날짜: {r.days.join(", ")}</p>}
              <p className="text-soft">
                <Phone value={r.phone} />
              </p>
            </>
          }
          side={
            <StatusButton
              name={`${r.name} 강의 신청`}
              done={Boolean(r.contacted_at)}
              todoLabel="연락 필요"
              doneLabel="연락 완료"
              action={setContacted.bind(null, r.id, !r.contacted_at)}
            />
          }
        />
      ))}
    </ul>
  );
}
