"use client";

import { useState, type ReactNode } from "react";
import { OPTIONS, blankContract, blankOptions } from "@/lib/contract";
import { count } from "@/lib/count";
import InAppNotice from "../InAppNotice";
import OptionList from "../studio/contract/OptionList";
import SaveBar from "../studio/contract/SaveBar";
import Sheet from "../studio/contract/Sheet";

/** 조항을 고르고 빈 양식을 저장해요. 고른 내용은 어디에도 남기지 않아요 */
export default function ContractForm({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState(blankOptions);
  const contract = blankContract(options);
  const on = OPTIONS.filter((o) => options[o.id]).length;

  return (
    <>
      <div className="mx-auto w-full max-w-3xl px-4 pb-10 print:max-w-none print:p-0">
        <InAppNotice todo="PDF 저장이" className="mt-4" />
        <details className="no-print mt-6 rounded-2xl border border-line bg-raised px-5 sm:px-6">
          <summary className="min-h-14 cursor-pointer py-4 font-bold">
            조항 고르기 <span className="ml-1 text-sm font-normal text-soft">{OPTIONS.length}개 중 {on}개 켜짐</span>
          </summary>
          <OptionList options={options} onChange={(id, checked) => setOptions((all) => ({ ...all, [id]: checked }))} />
        </details>
        <div className="mt-6 overflow-hidden rounded-2xl border border-line print:mt-0 print:overflow-visible print:rounded-none print:border-0">
          <Sheet c={contract} />
        </div>
        {children}
      </div>
      <SaveBar contract={contract} name="양식" label="빈 양식 PDF 저장" onSaved={() => count("contract_pdf", "/contract")} sticky />
    </>
  );
}
