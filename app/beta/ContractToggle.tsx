"use client";

import { useState } from "react";
import type { Clause } from "@/lib/contract";
import Switch from "../studio/contract/Switch";

export type IpVersion = { heading: string; clauses: Clause[] };
type Rows = [string, string][];

export default function ContractToggle(p: {
  label: string;
  notes: { on: string; off: string };
  others: string[];
  parties: Rows;
  summary: Rows;
  on: IpVersion;
  off: IpVersion;
}) {
  const [on, setOn] = useState(true);

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-4 rounded-[1.75rem] border border-line bg-[#e7ebfd] p-3 sm:p-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
      <div className="rounded-2xl bg-white p-5 max-lg:sticky max-lg:top-18 max-lg:z-10 max-lg:shadow-lg sm:p-7">
        <p className="text-xl font-bold max-lg:hidden">조항 켜고 끄기</p>
        <label className="flex cursor-pointer items-start justify-between gap-4 lg:mt-6">
          <span>
            <span className="text-lg font-semibold">{p.label}</span>
            <span aria-live="polite" className="mt-1 block leading-relaxed text-soft lg:min-h-[3.5rem]">
              {on ? p.notes.on : p.notes.off}
            </span>
          </span>
          <Switch checked={on} onChange={(e) => setOn(e.target.checked)} />
        </label>
        <div className="mt-6 border-t border-line pt-5 max-lg:hidden">
          <p className="text-soft">이런 조항도 켜고 끌 수 있어요</p>
          <p className="mt-2 leading-loose font-medium">{p.others.join(" · ")}</p>
        </div>
      </div>

      <article aria-label="계약서 예시" className="relative overflow-hidden rounded-2xl bg-white p-5 text-[13px] leading-relaxed text-[#1b1b1b] shadow-[0_18px_40px_rgba(47,107,255,0.12)] sm:p-10 sm:text-sm sm:leading-relaxed">
        <h3 className="text-center text-lg font-bold sm:text-xl">디자인 용역 표준도급계약서</h3>
        <table className="mt-6 w-full table-fixed border-collapse text-left">
          <tbody>
            {[...p.parties, ...p.summary].map(([k, v]) => (
              <tr key={k}>
                <th scope="row" className="w-20 border border-[#bbb] bg-[#f4f4f4] px-2 py-1.5 align-top font-medium sm:w-28">
                  {k}
                </th>
                <td className="border border-[#bbb] px-2 py-1.5">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p aria-hidden className="my-4 text-center tracking-[0.3em] text-[#8a8a8a]">···</p>
        {/* 두 가지를 같은 자리에 겹쳐 둬서, 스위치를 눌러도 종이 크기가 바뀌지 않아요 */}
        <div className="grid">
          <Version v={p.on} show={on} />
          <Version v={p.off} show={!on} />
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-white to-transparent" />
      </article>

      <p className="px-2 text-sm leading-relaxed text-soft lg:hidden">이런 조항도 켜고 끌 수 있어요: {p.others.join(" · ")}</p>
    </div>
  );
}

/** 새 글만 떠오르고 앞의 글은 바로 사라져요. 두 글이 겹쳐 보이지 않게 */
function Version({ v, show }: { v: IpVersion; show: boolean }) {
  return (
    <section
      aria-hidden={!show}
      className={`col-start-1 row-start-1 pb-10 ${show ? "transition-[opacity,translate] duration-300 motion-reduce:transition-none" : "invisible translate-y-2 opacity-0"}`}
    >
      <h4 className="font-bold">{v.heading}</h4>
      <ol className="mt-2 space-y-2">
        {v.clauses.map((c, i) => (
          <li key={c.text} className="flex gap-1.5 rounded-lg bg-[#eef2ff] px-3 py-2">
            <span className="shrink-0">{i + 1}.</span>
            <div className="min-w-0">
              {c.text}
              {c.list && (
                <ul className="mt-1">
                  {c.list.map((l, j) => (
                    <li key={l}>
                      {"가나다라마바사"[j]}. {l}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
