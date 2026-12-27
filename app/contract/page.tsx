import type { Metadata } from "next";
import Link from "next/link";
import { CONTRACT_NOTICE } from "@/lib/contract";
import ContractForm from "./ContractForm";

export const metadata: Metadata = {
  title: "디자인 용역 계약서 양식",
  description: "디자이너와 고객이 함께 쓰는 디자인 용역 계약서 양식이에요. 로그인 없이 전문을 읽고, 필요한 조항만 골라 빈 양식을 PDF로 저장할 수 있어요.",
};

/** 누구나 보는 빈 계약서 양식 (docs/decisions.md D50). 조항은 마이페이지의 계약서와 같은 lib/contract.ts를 써요 */
export default function ContractPage() {
  return (
    <main className="flex-1">
      <div className="no-print mx-auto w-full max-w-3xl px-4 pt-16">
        <h1 className="text-3xl font-bold">디자인 용역 계약서 양식</h1>
        <p className="mt-3 leading-relaxed text-soft">로그인 없이 누구나 읽고 저장할 수 있어요. 필요한 조항을 고르고 PDF로 저장한 다음, 빈칸을 적어서 쓰세요.</p>
        <p className="mt-3 leading-relaxed text-soft">
          계약서에서 <b className="text-foreground">도급인</b>은 일을 맡기는 고객, <b className="text-foreground">수급인</b>은 일을 하는 디자이너예요.
        </p>
        <p className="mt-5 rounded-2xl bg-tint px-5 py-4 leading-relaxed">{CONTRACT_NOTICE}</p>
      </div>
      <ContractForm>
        <aside className="no-print mt-6 rounded-2xl border border-line bg-raised p-5 sm:p-6">
          <h2 className="text-xl font-bold">빈칸을 직접 적기 번거롭다면</h2>
          <p className="mt-2 leading-relaxed text-soft">FAIRQUOTE에서 받은 견적은 고객 이름과 금액, 작업 내용이 계약서에 저절로 채워져요. 지금은 무료 Beta예요.</p>
          <Link href="/beta" className="mt-2 inline-flex min-h-11 items-center font-semibold text-accent-dark underline underline-offset-4">
            FAIRQUOTE 알아보기
          </Link>
        </aside>
      </ContractForm>
    </main>
  );
}
