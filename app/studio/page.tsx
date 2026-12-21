import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PHOTO_BUCKET } from "@/lib/photos";
import { resolveDays } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";
import StudioView, { type Tab } from "./StudioView";
import type { QuoteFile } from "./lists";

export const metadata: Metadata = {
  title: "대시보드",
  robots: { index: false, follow: false },
};

/** 사진 주소는 1시간만 열려요. 지나면 새로고침해요 */
const PHOTO_URL_SECONDS = 60 * 60;

type SearchParams = Promise<{ tab?: string | string[] }>;

/** [S7] 대시보드. 로그인한 디자이너가 자기 스튜디오에 들어온 견적과 강의 신청만 봐요. */
export default function StudioPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-4xl px-4 py-10">
        <Suspense fallback={<p className="text-soft">대시보드를 불러오는 중이에요…</p>}>
          <Dashboard searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function Dashboard({ searchParams }: { searchParams: SearchParams }) {
  // 미리 만들어 둘 수 없고, 요청할 때마다 새로 그려요
  await connection();
  const asked = (await searchParams).tab;
  const tab: Tab = asked === "class" || asked === "days" ? asked : "quotes";
  const supabase = await createClient();

  // 로그인 확인 (proxy.ts가 먼저 막지만, 여기서도 한 번 더 확인해요)
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) redirect("/login");

  // RLS 규칙 C, D, K: 내가 주인인 스튜디오의 것만 돌아와요 (조건을 안 붙여도 남의 것은 안 와요)
  const [studio, quotes, classes, days] = await Promise.all([
    supabase.from("studios").select("slug, name").maybeSingle(),
    supabase
      .from("quotes")
      .select("id, client_name, client_email, answers, total, needs_review, reviewed_at, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("class_applications")
      .select("id, course, name, phone, days, contacted_at, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("work_days").select("days").maybeSingle(),
  ]);
  for (const { error } of [studio, quotes, classes, days]) if (error) console.error("[studio]", error.message);

  return (
    <StudioView
      tab={tab}
      studioName={studio.data?.name ?? null}
      email={String(auth.claims.email ?? "")}
      quotes={quotes.data}
      files={tab === "quotes" ? await quoteFiles(supabase, (quotes.data ?? []).map((q) => q.id)) : new Map()}
      classes={classes.data}
      days={days.error ? null : resolveDays(days.data?.days)}
    />
  );
}

/** 견적별 레퍼런스 파일. RLS 규칙 F, H: 내 스튜디오 것만 돌아와요. 못 불러와도 견적은 보여줘요 */
async function quoteFiles(supabase: Awaited<ReturnType<typeof createClient>>, ids: string[]) {
  const files = new Map<string, QuoteFile[]>();
  if (ids.length === 0) return files;

  const { data: rows, error } = await supabase.from("quote_photos").select("quote_id, path").in("quote_id", ids).order("position");
  if (error) console.error("[studio] 사진", error.message);
  if (!rows || rows.length === 0) return files;

  const { data: signed } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrls(rows.map((r) => r.path), PHOTO_URL_SECONDS);
  const urls = new Map((signed ?? []).filter((s) => s.signedUrl).map((s) => [s.path, s.signedUrl]));
  for (const r of rows) {
    const url = urls.get(r.path);
    if (url) files.set(r.quote_id, [...(files.get(r.quote_id) ?? []), { url, kind: r.path.endsWith(".pdf") ? "pdf" : "jpg" }]);
  }
  return files;
}
