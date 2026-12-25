"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  BOND_FROM,
  FIELDS,
  MY_FIELDS,
  OPTIONS,
  buildContract,
  resolveOptions,
  seedChoices,
  seedFields,
  toWon,
  type Choices,
  type Contract,
  type ContractSeed,
  type FieldId,
  type Fields,
} from "@/lib/contract";
import Switch from "../Switch";

const INPUT = "mt-1.5 min-h-12 w-full rounded-xl border border-line bg-background px-4 text-base outline-none focus:border-accent";

/** 사업자등록번호와 계좌가 들어 있어서 서버로 보내지 않고, 이 브라우저에만 저장해요 */
const ME_KEY = "flow-contract-me";
const quoteKey = (id: string) => `flow-contract-${id}`;

const read = (key: string): Record<string, unknown> => {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "null");
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // 저장 공간이 막혀 있어도 계약서는 계속 쓸 수 있어요
  }
};
const pickFields = (from: unknown, ids: readonly FieldId[]): Partial<Fields> => {
  const o = (from && typeof from === "object" ? from : {}) as Record<string, unknown>;
  return Object.fromEntries(ids.flatMap((k) => (typeof o[k] === "string" ? [[k, o[k]]] : [])));
};
const pickChoices = (from: unknown): Partial<Choices> => {
  const o = (from && typeof from === "object" ? from : {}) as Record<string, unknown>;
  return Object.fromEntries(OPTIONS.flatMap(({ id }) => (typeof o[id] === "boolean" ? [[id, o[id]]] : [])));
};

/** 꼭 있어야 하는 칸. 비어 있으면 알려줘요 */
const NEEDED: [FieldId, string][] = [
  ["myBiz", "내 사업자등록번호"],
  ["myAddress", "내 주소"],
  ["account", "입금 계좌"],
  ["name", "고객 대표자명"],
  ["biz", "고객 사업자등록번호"],
  ["address", "고객 주소"],
  ["total", "계약 금액"],
  ["start", "착수일"],
  ["end", "납품일"],
  ["scope", "납품할 것"],
];

const noop = () => () => {};

export default function ContractEditor({ seed }: { seed: ContractSeed }) {
  // 브라우저에 저장한 내용을 읽어야 해서, 화면이 열린 뒤에 그려요
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return ready ? <Editor seed={seed} /> : <p className="text-soft">계약서를 준비하는 중이에요…</p>;
}

function Editor({ seed }: { seed: ContractSeed }) {
  const [fields, setFields] = useState<Fields>(() => ({
    ...seedFields(seed),
    ...pickFields(read(ME_KEY), MY_FIELDS),
    ...pickFields(read(quoteKey(seed.quoteId)).fields, FIELDS),
  }));
  const [choices, setChoices] = useState<Choices>(() => ({ ...seedChoices(seed), ...pickChoices(read(quoteKey(seed.quoteId)).choices) }));
  const [edited, setEdited] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    // 고친 뒤에만 저장해요. 열어 보기만 한 계약서는 남기지 않아요
    if (!edited) return;
    const t = setTimeout(() => {
      const me = Object.fromEntries(MY_FIELDS.map((k) => [k, fields[k]]));
      const mine = write(ME_KEY, me);
      const quote = write(quoteKey(seed.quoteId), { fields, choices });
      setSaveFailed(!mine || !quote);
    }, 300);
    return () => clearTimeout(t);
  }, [edited, fields, choices, seed.quoteId]);

  const set = (id: FieldId) => (value: string) => {
    setFields((f) => ({ ...f, [id]: value }));
    setEdited(true);
  };
  const clear = () => {
    if (!window.confirm("이 계약서에 적은 내용과 저장해 둔 내 정보를 이 브라우저에서 지울까요?")) return;
    try {
      localStorage.removeItem(ME_KEY);
      localStorage.removeItem(quoteKey(seed.quoteId));
    } catch {}
    setFields(seedFields(seed));
    setChoices(seedChoices(seed));
    setEdited(false);
  };

  const options = resolveOptions(choices, fields);
  const contract = buildContract(fields, options, seed);
  const missing = NEEDED.filter(([k]) => (k === "total" ? !toWon(fields.total) : !fields[k].trim())).map(([, label]) => label);
  const datesWrong = fields.start && fields.end && fields.end < fields.start;
  const input = (id: FieldId, label: string, more?: Omit<React.ComponentProps<"input">, "id" | "value" | "onChange"> & { note?: string }) => (
    <Field label={label} value={fields[id]} onChange={set(id)} {...more} />
  );

  return (
    <>
      <div className="no-print">
        <Link href="/studio" className="inline-flex min-h-11 items-center text-soft underline-offset-4 hover:underline">
          ← 대시보드
        </Link>
        <h1 className="mt-2 text-3xl font-bold">계약서 쓰기</h1>
        <p className="mt-2 max-w-2xl leading-relaxed text-soft">
          견적 내용을 옮겨 뒀어요. 빈칸을 채우고 필요한 조항을 켠 다음 PDF로 저장하세요. 적은 내용은 서버로 보내지 않고 이 브라우저에만 저장해요.
        </p>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] print:mt-0 print:block">
        <div className="no-print space-y-4">
          <Card title="조항 켜고 끄기" note="바꾸면 계약서와 조 번호가 바로 바뀌어요.">
            <ul className="divide-y divide-line">
              {OPTIONS.map((o) => (
                <li key={o.id}>
                  <label className="flex cursor-pointer items-start justify-between gap-4 py-4">
                    <span>
                      <span className="font-semibold">{o.label}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-soft">{options[o.id] ? o.on : o.off}</span>
                      {o.id === "bond" && choices.bond === null && (
                        <span className="mt-1 block text-sm text-accent-dark">
                          {(BOND_FROM / 10_000).toLocaleString("ko-KR")}만 원 이상이면 저절로 켜져요.
                        </span>
                      )}
                    </span>
                    <Switch
                      checked={options[o.id]}
                      onChange={(e) => {
                        const on = e.target.checked;
                        setChoices((c) => ({ ...c, [o.id]: on }));
                        setEdited(true);
                      }}
                    />
                  </label>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="계약 내용">
            {input("project", "용역 명칭", { maxLength: 100 })}
            <div className="grid gap-5 sm:grid-cols-2">
              {input("total", "계약 금액 (원, 부가세 포함)", { inputMode: "numeric" })}
              {input("upfront", "선금 (%)", { type: "number", min: 0, max: 100 })}
              {input("start", "착수일", { type: "date" })}
              {input("end", "납품일", { type: "date", note: seed.days ? `견적의 작업 기간은 ${seed.days}일이에요. 쉬는 날과 확인받는 시간을 더해 주세요.` : undefined })}
              {input("revisions", "수정 횟수", { type: "number", min: 0, max: 99, note: "0은 작업 기간 내 제한 없음" })}
              {input("afterDays", "납품 후 수정 (일)", { type: "number", min: 0, max: 365, note: "0은 없음" })}
            </div>
            {datesWrong && (
              <p role="alert" className="text-sm text-danger">
                납품일이 착수일보다 빨라요.
              </p>
            )}
            <label className="block">
              <span className="font-semibold">납품할 것</span>
              <textarea rows={5} maxLength={3000} value={fields.scope} onChange={(e) => set("scope")(e.target.value)} className={`${INPUT} py-3`} />
              <span className="mt-1.5 block text-sm text-soft">한 줄에 하나씩, 개수와 파일 형식까지 적으면 나중에 다툴 일이 줄어요.</span>
            </label>
          </Card>

          <Card title="고객 (도급인)">
            {input("company", "회사명", { maxLength: 100 })}
            {input("name", "대표자명", { maxLength: 50 })}
            {input("biz", "사업자등록번호", { maxLength: 20, placeholder: "000-00-00000" })}
            {input("address", "주소", { maxLength: 200 })}
            {input("contact", "연락처", { maxLength: 200 })}
          </Card>

          <Card title="나 (수급인)" note="한 번 적으면 다음 계약서에도 채워져요.">
            {input("myCompany", "회사명", { maxLength: 100 })}
            {input("myName", "대표자명", { maxLength: 50, note: "사업자등록증에 적힌 이름으로 적어 주세요." })}
            {input("myBiz", "사업자등록번호", { maxLength: 20, placeholder: "000-00-00000" })}
            {input("myAddress", "주소", { maxLength: 200 })}
            {input("myContact", "연락처", { maxLength: 200 })}
            {input("account", "입금 계좌", { maxLength: 100, placeholder: "은행, 계좌번호, 예금주" })}
          </Card>
        </div>

        <div className="space-y-4 lg:sticky lg:top-20 print:static">
          <div className="no-print rounded-2xl border border-line bg-raised p-5">
            {missing.length > 0 ? (
              <p className="leading-relaxed">
                <b>아직 비어 있어요</b>
                <span className="block text-sm text-soft">{missing.join(", ")}</span>
              </p>
            ) : (
              <p className="font-bold">빈칸을 모두 채웠어요.</p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <button type="button" onClick={() => window.print()} className="min-h-12 rounded-full bg-accent-dark px-6 font-semibold text-white hover:bg-accent">
                인쇄·PDF로 저장
              </button>
              <button type="button" onClick={clear} className="min-h-11 text-sm text-soft underline underline-offset-4 hover:text-foreground">
                적은 내용 지우기
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-soft">
              참고용 양식이고 법률 자문이 아니에요. 금액이 크거나 조건이 복잡하면 서명하기 전에 변호사에게 확인해 주세요.
            </p>
            {saveFailed && (
              <p role="alert" className="mt-2 text-sm text-danger">
                이 브라우저에는 저장할 수 없어요. 창을 닫기 전에 PDF로 저장해 주세요.
              </p>
            )}
          </div>
          <div tabIndex={0} aria-label="계약서 미리보기" className="overflow-y-auto rounded-2xl border border-line lg:max-h-[calc(100svh-20rem)] print:max-h-none print:overflow-visible print:rounded-none print:border-0">
            <Sheet c={contract} />
          </div>
        </div>
      </div>
    </>
  );
}

function Card({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="space-y-5 rounded-2xl border border-line bg-raised p-5 sm:p-6">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        {note && <p className="mt-1 text-soft">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({ label, note, value, onChange, ...input }: { label: string; note?: string; value: string; onChange: (v: string) => void } & Omit<React.ComponentProps<"input">, "value" | "onChange">) {
  return (
    <label className="block">
      <span className="font-semibold">{label}</span>
      <input autoComplete="off" {...input} value={value} onChange={(e) => onChange(e.target.value)} className={INPUT} />
      {note && <span className="mt-1.5 block text-sm text-soft">{note}</span>}
    </label>
  );
}

/** 인쇄되는 계약서 */
function Sheet({ c }: { c: Contract }) {
  const date = <p className="mt-6 text-center">20[&nbsp;&nbsp;&nbsp;&nbsp;]년 [&nbsp;&nbsp;&nbsp;&nbsp;]월 [&nbsp;&nbsp;&nbsp;&nbsp;]일</p>;
  const sign = (
    <div className="mt-6 grid gap-4 break-inside-avoid sm:grid-cols-2 print:grid-cols-2">
      <p>도급인 {c.sign.theirs} (인)</p>
      <p>수급인 {c.sign.mine} (인)</p>
    </div>
  );
  return (
    <article className="contract bg-white p-6 text-[13px] leading-relaxed text-[#1b1b1b] sm:p-10">
      <h2 className="text-center text-xl font-bold">디자인 용역 표준도급계약서</h2>

      <h3 className="mt-8 font-bold">계약 당사자</h3>
      <div className="mt-2 grid gap-3 sm:grid-cols-2 print:grid-cols-2">
        <Table title="도급인" rows={c.theirs} />
        <Table title="수급인" rows={c.mine} />
      </div>
      <h3 className="mt-6 font-bold">계약 내용</h3>
      <div className="mt-2">
        <Table rows={c.summary} />
      </div>
      <p className="mt-6">
        도급인과 수급인은 붙임의 계약문서에 의하여 위 디자인 용역에 대한 계약을 체결하고 신의에 따라 성실히 계약상의 의무를 이행할 것을 확약하며, 이 계약의 증거로서 계약서를 작성하여 당사자가 기명날인한 후 각각 1통씩 보관한다.
      </p>
      {date}
      {sign}

      <div className="mt-10 space-y-5 print:mt-0 print:break-before-page">
        {c.articles.map((a) => (
          <section key={a.no}>
            <h3 className="break-after-avoid font-bold">
              제{a.no}조 ({a.title})
            </h3>
            <ol className="mt-1 space-y-1">
              {a.clauses.map((cl, i) => (
                <li key={i} className="flex gap-1.5">
                  {a.clauses.length > 1 && <span className="shrink-0">{i + 1}.</span>}
                  <div className="min-w-0 flex-1 break-words">
                    {cl.text}
                    {cl.list && (
                      <ul className="mt-0.5 space-y-0.5">
                        {cl.list.map((l, j) => (
                          <li key={j} className="flex gap-1.5">
                            <span className="shrink-0">{"가나다라마바사아자차카타파하"[j] ? `${"가나다라마바사아자차카타파하"[j]}.` : "-"}</span>
                            <span className="min-w-0 break-words">{l}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {a.title === "보수" && i === 0 && (
                      <table className="my-2 w-full border-collapse break-inside-avoid text-left">
                        <thead>
                          <tr>
                            {["구분", "지급일", "지급금액"].map((h) => (
                              <th key={h} className="border border-[#bbb] bg-[#f4f4f4] px-2 py-1 font-semibold">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {c.payments.map((p) => (
                            <tr key={p.label}>
                              <td className="border border-[#bbb] px-2 py-1">{p.label}</td>
                              <td className="border border-[#bbb] px-2 py-1">{p.when}</td>
                              <td className="border border-[#bbb] px-2 py-1 tabular-nums">{p.amount}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <div className="break-inside-avoid">
        <p className="mt-8">본 계약의 성립을 증명하기 위해 계약서 2부를 작성하여 각각 서명 후 1부씩 보관한다.</p>
        {date}
        {sign}
      </div>
    </article>
  );
}

function Table({ title, rows }: { title?: string; rows: [string, string][] }) {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      {title && <caption className="pb-1 text-left font-semibold">{title}</caption>}
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k}>
            <th scope="row" className="w-24 border border-[#bbb] bg-[#f4f4f4] px-2 py-1.5 align-top font-medium">
              {k}
            </th>
            <td className="border border-[#bbb] px-2 py-1.5 break-words">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
