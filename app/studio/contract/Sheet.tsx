"use client";

import { useState } from "react";
import { BLANK, EXTRA, EXTRA_TITLE, baseOf, type Article, type Contract, type Edit } from "@/lib/contract";
import ArticleEditor from "./[id]/ArticleEditor";

/** 인쇄되는 계약서. onEdit이 없으면 읽기만 하는 빈 양식이에요 */
export default function Sheet({ c, onEdit }: { c: Contract; onEdit?: (key: string, edit: Edit | null) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const e = c.signatures;
  const date = <p className="mt-6 text-center">{e?.date ?? <>20[&nbsp;&nbsp;&nbsp;&nbsp;]년 [&nbsp;&nbsp;&nbsp;&nbsp;]월 [&nbsp;&nbsp;&nbsp;&nbsp;]일</>}</p>;
  /** 이름을 적고 그 아래에 서명을 둬요. 이름이 길어도 양쪽 서명이 같은 높이에 와요 */
  const signer = (label: string, png?: string) => (
    <div className="flex min-w-0 flex-col justify-between gap-1">
      <p className="break-words">
        {label}
        {!e && " (인)"}
      </p>
      {e && (
        <div className="flex h-14 items-center">
          {png ? (
            // eslint-disable-next-line @next/next/no-img-element -- 서버에 파일이 없는 서명 그림이에요
            <img src={png} alt="서명" className="h-full w-auto max-w-full" />
          ) : (
            <span className="text-[#6b7280]">(서명 전)</span>
          )}
        </div>
      )}
    </div>
  );
  const sign = (
    <div className="mt-6 grid gap-4 break-inside-avoid sm:grid-cols-2 print:grid-cols-2">
      {signer(`도급인 ${c.sign.theirs}${e?.theirName ? ` (서명자 ${e.theirName})` : ""}`, e?.theirs)}
      {signer(`수급인 ${c.sign.mine}`, e?.mine)}
    </div>
  );
  return (
    <article className="contract bg-white p-6 text-[13px] leading-relaxed text-[#1b1b1b] sm:p-10">
      <h2 className="text-center text-xl font-bold">디자인 용역 표준도급계약서</h2>

      <h3 className="mt-8 font-bold">계약 당사자</h3>
      <div className="mt-2 grid gap-3 sm:grid-cols-2 print:grid-cols-2">
        <Table title="도급인" rows={c.theirs} mark={Boolean(onEdit)} />
        <Table title="수급인" rows={c.mine} mark={Boolean(onEdit)} />
      </div>
      <h3 className="mt-6 font-bold">계약 내용</h3>
      <div className="mt-2">
        <Table rows={c.summary} mark={Boolean(onEdit)} />
      </div>
      <p className="mt-6">
        도급인과 수급인은 붙임의 계약문서에 의하여 위 디자인 용역에 대한 계약을 체결하고 신의에 따라 성실히 계약상의 의무를 이행할 것을 확약하며, 이 계약의 증거로서 계약서를 작성하여 당사자가 기명날인한 후 각각 1통씩 보관한다.
      </p>
      {date}
      {sign}

      <div className="mt-10 space-y-5 print:mt-0 print:break-before-page">
        {c.articles.map((a) => (
          <section key={a.key}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="break-after-avoid font-bold">
                제{a.no}조 ({a.title.trim() || a.original.title})
                {a.edited && a.key !== EXTRA && <span className="no-print ml-2 rounded-full bg-[#e7ebfd] px-2 py-0.5 text-xs font-semibold text-[#1d4ed8]">고침</span>}
              </h3>
              {/* 누르는 넓이는 44px로 두고, 글줄 간격은 벌어지지 않게 해요 */}
              {onEdit && (
                <button
                  type="button"
                  aria-expanded={open === a.key}
                  aria-label={`제${a.no}조 ${open === a.key ? "고치기 마치기" : "고치기"}`}
                  onClick={() => setOpen(open === a.key ? null : a.key)}
                  className="no-print -my-3 min-h-11 shrink-0 px-2 font-semibold text-[#1d4ed8] underline-offset-4 hover:underline"
                >
                  {open === a.key ? "완료" : "고치기"}
                </button>
              )}
            </div>
            {onEdit && a.stale && (
              <div className="no-print my-2 rounded-xl bg-[#fff1e6] p-3 text-[#7a3200]">
                <p>고친 뒤에 계약 내용이나 켠 조항이 바뀌어서, 이 문장과 맞지 않을 수 있어요.</p>
                <div className="flex flex-wrap gap-x-4">
                  <button type="button" onClick={() => onEdit(a.key, { base: baseOf(a), title: a.title, clauses: a.clauses })} className="min-h-11 font-semibold underline underline-offset-4">
                    확인했어요, 내 문장 쓰기
                  </button>
                  <button type="button" onClick={() => onEdit(a.key, null)} className="min-h-11 font-semibold underline underline-offset-4">
                    바뀐 원래 문장으로
                  </button>
                </div>
              </div>
            )}
            {onEdit && open === a.key && (
              <ArticleEditor
                article={a}
                onChange={(edit) => onEdit(a.key, edit)}
                onRemove={() => {
                  onEdit(a.key, a.key === EXTRA ? null : { base: baseOf(a), title: a.title, clauses: a.clauses, removed: true });
                  setOpen(null);
                }}
              />
            )}
            {/* 고치는 중에 인쇄해도 입력칸이 아니라 글로 나와요 */}
            <div className={open === a.key ? "hidden print:block" : ""}>
              <Clauses a={a} payments={a.key === "pay" ? c.payments : undefined} />
            </div>
          </section>
        ))}
        {onEdit && !c.articles.some((a) => a.key === EXTRA) && (
          <button
            type="button"
            onClick={() => {
              onEdit(EXTRA, { base: "", title: EXTRA_TITLE, clauses: [{ text: "" }] });
              setOpen(EXTRA);
            }}
            className="no-print min-h-11 w-full rounded-xl border border-dashed border-[#8a94a6] font-semibold text-[#1d4ed8] hover:bg-[#f4f6f8]"
          >
            + 특약 넣기
          </button>
        )}
      </div>

      <div className="break-inside-avoid">
        <p className="mt-8">본 계약의 성립을 증명하기 위해 계약서 2부를 작성하여 각각 서명 후 1부씩 보관한다.</p>
        {date}
        {sign}
        {e?.note && <p className="mt-4 text-xs break-all">{e.note}</p>}
      </div>
    </article>
  );
}

/** 조항의 본문. 비워 둔 문장은 빼고 보여줘요 */
function Clauses({ a, payments }: { a: Article; payments?: Contract["payments"] }) {
  const filled = a.clauses
    .map((c) => ({ text: c.text.trim(), list: c.list?.map((l) => l.trim()).filter(Boolean) }))
    .filter((c) => c.text || c.list?.length);
  const clauses = filled.length ? filled : [{ text: BLANK, list: undefined }];
  return (
    <ol className="mt-1 space-y-1">
      {clauses.map((cl, i) => (
        <li key={i} className="flex gap-1.5">
          {clauses.length > 1 && <span className="shrink-0">{i + 1}.</span>}
          <div className="min-w-0 flex-1 break-words">
            <span className="whitespace-pre-line">{cl.text}</span>
            {cl.list && cl.list.length > 0 && (
              <ul className="mt-0.5 space-y-0.5">
                {cl.list.map((l, j) => (
                  <li key={j} className="flex gap-1.5">
                    <span className="shrink-0">{"가나다라마바사아자차카타파하"[j] ? `${"가나다라마바사아자차카타파하"[j]}.` : "-"}</span>
                    <span className="min-w-0 break-words">{l}</span>
                  </li>
                ))}
              </ul>
            )}
            {payments && i === 0 && <Payments rows={payments} />}
          </div>
        </li>
      ))}
    </ol>
  );
}

function Payments({ rows }: { rows: Contract["payments"] }) {
  const cell = "border border-[#bbb] px-2 py-1";
  return (
    <table className="my-2 w-full border-collapse break-inside-avoid text-left">
      <thead>
        <tr>
          {["구분", "지급일", "지급금액"].map((h) => (
            <th key={h} className={`${cell} bg-[#f4f4f4] font-semibold`}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((p) => (
          <tr key={p.label}>
            <td className={cell}>{p.label}</td>
            <td className={cell}>{p.when}</td>
            <td className={`${cell} tabular-nums`}>{p.amount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** mark: 빈칸을 빨갛게 보여줄지 */
function Table({ title, rows, mark }: { title?: string; rows: [string, string][]; mark: boolean }) {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      {title && <caption className="pb-1 text-left font-semibold">{title}</caption>}
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k}>
            <th scope="row" className="w-28 border border-[#bbb] bg-[#f4f4f4] px-2 py-1.5 align-top font-medium">
              {k}
            </th>
            <td className={`border border-[#bbb] px-2 py-1.5 break-words ${mark && v.includes("\u00a0") ? "bg-[#fdecec] text-[#c62828] print:bg-transparent print:text-inherit" : ""}`}>{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
