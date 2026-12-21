import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { calculateQuote, formatWon, type Answers } from "@/lib/pricing";
import { PHOTO_BUCKET, countFiles, type PhotoKind } from "@/lib/photos";
import { QUESTIONS, answerLabel } from "@/lib/questions";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../login/actions";
import ReviewStatus from "./ReviewStatus";

export const metadata: Metadata = {
  title: "견적함",
  robots: { index: false, follow: false },
};

/** 사진 주소는 1시간만 열려요. 지나면 새로고침해요 */
const PHOTO_URL_SECONDS = 60 * 60;
/** 의뢰 내용에 함께 보여줄 답 */
const DETAIL_IDS = ["start_date", "phone", "references"];

const SERVICE_LABEL: Record<string, string> = {
  branding: "브랜딩",
  web: "웹사이트",
  app: "앱",
  detail: "상세페이지",
  print: "인쇄·패키지",
  etc: "기타",
};

/** [S7] 견적함. 로그인한 디자이너가 자기 스튜디오에 들어온 견적만 봐요. */
export default function StudioPage() {
  return (
    <main className="dark-page flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-4xl px-4 py-10">
        <Suspense fallback={<p className="text-sm text-soft">견적함을 불러오는 중이에요…</p>}>
          <Inbox />
        </Suspense>
      </div>
    </main>
  );
}

async function Inbox() {
  // 견적함은 미리 만들어 둘 수 없고, 요청할 때마다 새로 그려요
  await connection();
  const supabase = await createClient();

  // 로그인 확인 (proxy.ts가 먼저 막지만, 여기서도 한 번 더 확인해요)
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) redirect("/login");

  // RLS 규칙 C: 내가 주인인 스튜디오만 돌아와요
  const { data: studio } = await supabase.from("studios").select("slug, name").maybeSingle();

  // RLS 규칙 D: 내 스튜디오 견적만 돌아와요 (조건을 안 붙여도 남의 견적은 안 와요)
  const { data: quotes, error } = await supabase
    .from("quotes")
    .select("id, client_name, answers, total, needs_review, reviewed_at, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) console.error("[studio]", error.message);

  // RLS 규칙 F, H: 내 스튜디오 사진만 돌아와요. 못 불러와도 견적은 보여줘요
  const photos = new Map<string, { url: string; kind: PhotoKind }[]>();
  if (quotes && quotes.length > 0) {
    const { data: rows, error: photoError } = await supabase
      .from("quote_photos")
      .select("quote_id, path")
      .in("quote_id", quotes.map((q) => q.id))
      .order("position");
    if (photoError) console.error("[studio] 사진", photoError.message);
    if (rows && rows.length > 0) {
      const { data: signed } = await supabase.storage
        .from(PHOTO_BUCKET)
        .createSignedUrls(rows.map((r) => r.path), PHOTO_URL_SECONDS);
      const urls = new Map((signed ?? []).filter((s) => s.signedUrl).map((s) => [s.path, s.signedUrl]));
      for (const r of rows) {
        const url = urls.get(r.path);
        const kind = r.path.endsWith(".pdf") ? "pdf" : "jpg";
        if (url) photos.set(r.quote_id, [...(photos.get(r.quote_id) ?? []), { url, kind }]);
      }
    }
  }

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-xs tracking-[0.2em] text-soft">{studio?.name ?? "스튜디오 없음"}</p>
          <h1 className="mt-1 text-3xl font-bold">견적함</h1>
          <p className="mt-1 text-sm text-soft">{String(auth.claims.email ?? "")}</p>
        </div>
        <form action={signOut}>
          <button className="rounded-full border border-line px-4 py-2 text-sm hover:bg-tint">
            로그아웃
          </button>
        </form>
      </header>

      {!studio && (
        <p className="mt-8 rounded-2xl border border-line px-5 py-4 text-sm">
          이 계정에 연결된 스튜디오가 없어요. 견적이 보이지 않아요.
        </p>
      )}

      {studio && (!quotes || quotes.length === 0) && (
        <p className="mt-8 text-sm text-soft">아직 들어온 견적이 없어요.</p>
      )}

      {quotes && quotes.length > 0 && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="text-xs text-soft">
              <tr className="border-b border-line">
                <th className="py-3 font-normal">날짜</th>
                <th className="py-3 font-normal">고객</th>
                <th className="py-3 font-normal">작업</th>
                <th className="py-3 text-right font-normal">총액</th>
                <th className="py-3 text-right font-normal">상태</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((q) => {
                const services = (q.answers as Record<string, unknown>).service_types;
                const serviceText = (Array.isArray(services) ? services : [services])
                  .filter(Boolean)
                  .map((s) => SERVICE_LABEL[String(s)] ?? String(s))
                  .join(", ");
                const { request_note, rfp_more } = q.answers as Record<string, unknown>;
                const note = [request_note, rfp_more && `[추가 답변]\n${rfp_more}`].filter(Boolean).join("\n\n");
                const details = QUESTIONS.filter((x) => DETAIL_IDS.includes(x.id) && (q.answers as Answers)[x.id]);
                const pics = photos.get(q.id) ?? [];
                const { reviewReasons, noPrice } = calculateQuote(q.answers as Answers);
                return (
                  <tr key={q.id} className="border-b border-line">
                    <td className="py-3 text-soft">
                      {new Date(q.created_at).toLocaleDateString("ko-KR", {
                        timeZone: "Asia/Seoul",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-3">
                      <Link href={`/q/${q.id}`} target="_blank" className="underline-offset-2 hover:underline">
                        {q.client_name}
                      </Link>
                      {reviewReasons.length > 0 && (
                        <details className="mt-1 text-xs text-soft">
                          <summary className="cursor-pointer">확인할 부분 {reviewReasons.length}개</summary>
                          <ul className="mt-2 max-w-md space-y-1">
                            {reviewReasons.map((r) => (
                              <li key={r}>· {r}</li>
                            ))}
                          </ul>
                        </details>
                      )}
                      {(details.length > 0 || pics.length > 0) && (
                        <details className="mt-1 text-xs text-soft">
                          <summary className="cursor-pointer">
                            {[...details.map((x) => x.summaryLabel), countFiles(pics)]
                              .filter(Boolean)
                              .join(" · ")}
                          </summary>
                          <ul className="mt-2 max-w-md space-y-1 break-words">
                            {details.map((x) => (
                              <li key={x.id}>
                                {x.summaryLabel}: {answerLabel(x, (q.answers as Answers)[x.id])}
                              </li>
                            ))}
                          </ul>
                          {pics.length > 0 && (
                            <div className="mt-2 flex max-w-md flex-wrap gap-2">
                              {pics.map(({ url, kind }, i) => (
                                <a key={url} href={url} target="_blank" rel="noreferrer">
                                  {kind === "pdf" ? (
                                    <span className="grid size-20 place-items-center rounded-lg bg-raised text-sm font-bold">
                                      PDF {i + 1}
                                    </span>
                                  ) : (
                                    /* eslint-disable-next-line @next/next/no-img-element -- 1시간만 열리는 비공개 주소라 이미지 최적화를 거치지 않아요 */
                                    <img src={url} alt={`레퍼런스 사진 ${i + 1}`} loading="lazy" className="size-20 rounded-lg object-cover" />
                                  )}
                                </a>
                              ))}
                            </div>
                          )}
                        </details>
                      )}
                      {note && (
                        <details className="mt-1 text-xs text-soft">
                          <summary className="cursor-pointer">의뢰서 보기</summary>
                          <p className="mt-2 max-h-80 max-w-md overflow-y-auto break-words whitespace-pre-wrap">{note}</p>
                        </details>
                      )}
                    </td>
                    <td className="py-3">{serviceText}</td>
                    <td className="py-3 text-right">{noPrice ? "별도 견적" : formatWon(q.total)}</td>
                    <td className="py-3 text-right">
                      {q.needs_review ? (
                        <ReviewStatus quoteId={q.id} name={q.client_name} reviewed={Boolean(q.reviewed_at)} />
                      ) : (
                        <span className="text-xs text-soft">바로 확정 가능</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
