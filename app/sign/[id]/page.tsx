import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import type { Contract } from "@/lib/contract";
import { createAdminClient } from "@/lib/supabase/admin";
import { isQuoteId } from "@/lib/supabase/public";
import SignForm from "./SignForm";

export const metadata: Metadata = { title: "계약서 서명", robots: { index: false, follow: false } };

/** 고객이 로그인 없이 계약서를 읽고 서명해요 (docs/decisions.md D55) */
export default function SignPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-3xl px-4 py-10 print:max-w-none print:p-0">
        <Suspense fallback={<p className="text-soft">계약서를 불러오는 중이에요…</p>}>
          <Loader params={params} />
        </Suspense>
      </div>
    </main>
  );
}

const day = (v: string) => new Date(v).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Seoul" });

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!isQuoteId(id)) notFound();
  const db = createAdminClient();
  if (!db) return <p>전자서명은 아직 준비 중이에요.</p>;

  const { data, error } = await db
    .from("contracts")
    .select("content, content_hash, client_email, studio_sign, client_sign, signer_name, signed_at, voided_at, expires_at")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    console.error("[sign] 열기", error.message);
    return <p role="alert" className="text-danger">계약서를 불러오지 못했어요. 새로고침해 주세요.</p>;
  }
  if (!data) notFound();
  if (data.voided_at || (!data.signed_at && new Date(data.expires_at) < new Date())) return <p>닫힌 링크예요. 보낸 분에게 새 링크를 요청해 주세요.</p>;

  const content = data.content as Contract;
  const contract: Contract = {
    ...content,
    signatures: {
      mine: data.studio_sign,
      theirs: data.client_sign ?? undefined,
      theirName: data.signer_name ?? undefined,
      // 서명하기 전에는 오늘 날짜를 보여줘요. 서명하면 그날로 남아요
      date: day(data.signed_at ?? new Date().toISOString()),
      note: `이 계약은 당사자의 합의에 따라 전자서명으로 체결해요. 문서 확인값 ${data.content_hash}`,
    },
  };
  const [user, domain] = String(data.client_email).split("@");
  return <SignForm id={id} contract={contract} signed={Boolean(data.signed_at)} email={`${user.slice(0, 2)}***@${domain}`} />;
}
