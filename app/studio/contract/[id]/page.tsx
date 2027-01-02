import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import type { ContractSeed } from "@/lib/contract";
import { calculateQuote, type Answers } from "@/lib/pricing";
import type { StudioRow } from "@/lib/studio";
import { isQuoteId } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import ContractEditor from "./ContractEditor";

export const metadata: Metadata = {
  title: "계약서 쓰기",
  robots: { index: false, follow: false },
};

/** 받은 견적으로 계약서를 써요. 로그인한 디자이너가 자기 견적만 열 수 있어요 (docs/decisions.md D41) */
export default function ContractPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[96rem] px-4 py-10 lg:px-8 print:max-w-none print:p-0">
        <Suspense fallback={<p className="text-soft">견적을 불러오는 중이에요…</p>}>
          <Loader params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!isQuoteId(id)) notFound();

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) redirect("/login");

  // RLS 규칙 C, D: 내 스튜디오의 견적이 아니면 아무것도 오지 않아요
  const [studio, quote] = await Promise.all([
    supabase.from("studios").select("name, designer_name, contact_email").maybeSingle(),
    supabase.from("quotes").select("client_name, client_email, answers, created_at").eq("id", id).maybeSingle(),
  ]);
  for (const { error } of [studio, quote]) if (error) console.error("[contract]", error.message);
  if (studio.error || quote.error) {
    return (
      <p role="alert" className="text-danger">
        견적을 불러오지 못했어요. 새로고침해 주세요.
      </p>
    );
  }
  if (!studio.data || !quote.data) notFound();

  const s = studio.data as Pick<StudioRow, "name" | "designer_name" | "contact_email">;
  const answers = quote.data.answers as Answers;
  const q = calculateQuote(answers);
  const seed: ContractSeed = {
    quoteId: id,
    quotedAt: new Date(quote.data.created_at).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Seoul" }),
    total: q.noPrice ? 0 : q.total,
    days: q.noPrice ? 0 : q.totalDays,
    start: String(answers.start_date ?? ""),
    project: `${quote.data.client_name} 디자인 용역`,
    scope: q.lines.map((l) => (l.qty > 1 ? `${l.label} × ${l.qty}` : l.label)).join("\n"),
    client: quote.data.client_name,
    clientContact: [answers.phone, quote.data.client_email].filter(Boolean).join(" / "),
    studio: s.name,
    designer: s.designer_name ?? "",
    email: s.contact_email ?? "",
    // 견적에 함께 저장한 조건. FLOW STUDIO 견적에는 없어서 견적서에 적힌 값을 써요
    upfront: q.terms?.upfront ?? 50,
    revisions: q.unlimitedRevisions ? 0 : (q.terms?.revisions ?? 2),
    afterDays: q.terms?.afterDays ?? 7,
    source: q.terms?.source ?? true,
  };
  return <ContractEditor seed={seed} />;
}
