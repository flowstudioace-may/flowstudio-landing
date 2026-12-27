"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  BANKS,
  BLANK,
  BOND_FROM,
  CONTRACT_NOTICE,
  EXTRA,
  EXTRA_TITLE,
  FIELDS,
  MY_FIELDS,
  OPTIONS,
  baseOf,
  bizError,
  buildContract,
  formatBiz,
  formatTotal,
  readEdits,
  resolveOptions,
  seedChoices,
  seedFields,
  splitAccount,
  toWon,
  type Article,
  type Choices,
  type Contract,
  type ContractSeed,
  type Edit,
  type Edits,
  type FieldId,
  type Fields,
} from "@/lib/contract";
import InAppNotice, { useInApp } from "../../../InAppNotice";
import Switch from "../Switch";
import AddressSearch from "./AddressSearch";
import ArticleEditor from "./ArticleEditor";

const INPUT = "mt-1.5 min-h-12 w-full rounded-xl border border-line bg-background px-4 text-base outline-none focus:border-accent aria-invalid:border-2 aria-invalid:border-danger";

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

/** 꼭 있어야 하는 칸. 화면에 나오는 순서대로 알려줘요 */
const NEEDED: [FieldId, string][] = [
  ["total", "계약 금액"],
  ["start", "착수일"],
  ["end", "납품일"],
  ["scope", "납품할 것"],
  ["name", "고객 대표자명"],
  ["biz", "고객 사업자번호"],
  ["address", "고객 주소"],
  ["myBiz", "내 사업자번호"],
  ["myAddress", "내 주소"],
  ["bank", "은행"],
  ["accountNo", "계좌번호"],
];
const isMissing = (f: Fields, k: FieldId) => (k === "total" ? !toWon(f.total) : !f[k].trim() || ((k === "biz" || k === "myBiz") && Boolean(bizError(f[k]))));

/** 그 칸으로 데려가서 바로 적을 수 있게 해요 */
const goTo = (id: FieldId) => {
  const el = document.getElementById(`field-${id}`);
  el?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  el?.focus({ preventScroll: true });
};

const noop = () => () => {};

export default function ContractEditor({ seed }: { seed: ContractSeed }) {
  // 브라우저에 저장한 내용을 읽어야 해서, 화면이 열린 뒤에 그려요
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return ready ? <Editor seed={seed} /> : <p className="text-soft">계약서를 준비하는 중이에요…</p>;
}

function Editor({ seed }: { seed: ContractSeed }) {
  const [fields, setFields] = useState<Fields>(() => ({
    ...seedFields(seed),
    ...splitAccount(read(ME_KEY).account),
    ...pickFields(read(ME_KEY), MY_FIELDS),
    ...pickFields(read(quoteKey(seed.quoteId)).fields, FIELDS),
  }));
  const [choices, setChoices] = useState<Choices>(() => ({ ...seedChoices(seed), ...pickChoices(read(quoteKey(seed.quoteId)).choices) }));
  const [edits, setEdits] = useState<Edits>(() => readEdits(read(quoteKey(seed.quoteId)).edits));
  const [edited, setEdited] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    // 고친 뒤에만 저장해요. 열어 보기만 한 계약서는 남기지 않아요
    if (!edited) return;
    const t = setTimeout(() => {
      const me = Object.fromEntries(MY_FIELDS.map((k) => [k, fields[k]]));
      const mine = write(ME_KEY, me);
      const quote = write(quoteKey(seed.quoteId), { fields, choices, edits });
      setSaveFailed(!mine || !quote);
    }, 300);
    return () => clearTimeout(t);
  }, [edited, fields, choices, edits, seed.quoteId]);

  const set = (id: FieldId) => (value: string) => {
    setFields((f) => ({ ...f, [id]: value }));
    setEdited(true);
  };
  /** 조항 하나를 고치거나(edit), 원래대로 돌려요(null) */
  const setEdit = (key: string, edit: Edit | null) => {
    setEdits((all) => {
      const next = { ...all };
      if (edit) next[key] = edit;
      else delete next[key];
      return next;
    });
    setEdited(true);
  };
  /** 뺐던 조항을 다시 넣어요. 빼기 전에 고친 문장이 있으면 그대로 살려요 */
  const putBack = (key: string) => {
    const { base, title, clauses } = edits[key];
    setEdit(key, baseOf({ original: { title, clauses } }) === base ? null : { base, title, clauses });
  };
  const clear = () => {
    if (!window.confirm("이 계약서에 적은 내용과 고친 문장, 저장해 둔 내 정보를 이 브라우저에서 지울까요?")) return;
    try {
      localStorage.removeItem(ME_KEY);
      localStorage.removeItem(quoteKey(seed.quoteId));
    } catch {}
    setFields(seedFields(seed));
    setChoices(seedChoices(seed));
    setEdits({});
    setEdited(false);
  };

  const options = resolveOptions(choices, fields);
  const contract = buildContract(fields, options, seed, edits);
  const stale = contract.articles.filter((a) => a.stale);
  const missing = NEEDED.filter(([k]) => isMissing(fields, k));
  const empty = (id: FieldId) => missing.some(([k]) => k === id);
  const datesWrong = fields.start && fields.end && fields.end < fields.start;
  const input = (id: FieldId, label: string, more?: Omit<React.ComponentProps<"input">, "id" | "value" | "onChange"> & { note?: string; format?: (v: string) => string }) => (
    <Field id={id} label={label} missing={empty(id)} value={fields[id]} onChange={set(id)} {...more} />
  );
  const biz = (id: "biz" | "myBiz") => input(id, "사업자등록번호", { inputMode: "numeric", format: formatBiz, placeholder: "숫자 10자리", note: bizError(fields[id]) || "숫자만 적으면 -는 저절로 들어가요." });
  const address = (id: "address" | "myAddress", more: "addressMore" | "myAddressMore") => <AddressField id={id} missing={empty(id)} value={fields[id]} onChange={set(id)} more={fields[more]} moreId={more} onMore={set(more)} />;

  return (
    <>
      <div className="no-print">
        <Link href="/studio" className="inline-flex min-h-11 items-center text-soft underline-offset-4 hover:underline">
          ← 마이페이지
        </Link>
        <h1 className="mt-2 text-3xl font-bold">계약서 쓰기</h1>
        <p className="mt-2 max-w-2xl leading-relaxed text-soft">
          견적 내용을 옮겨 뒀어요. 빈칸을 채우고 필요한 조항을 켠 다음, 화면 아래의 ‘PDF 저장’을 누르세요. 적은 내용은 서버로 보내지 않고 이 브라우저에만 저장해요.
        </p>
        <p className="mt-4 max-w-2xl rounded-2xl bg-tint px-5 py-4 leading-relaxed">
          <b>Beta라서 무료로 제공해요.</b> {CONTRACT_NOTICE}
        </p>
        <InAppNotice todo="PDF 저장이" className="mt-4 max-w-2xl" />
      </div>

      <div className="mt-8 grid items-start gap-6 pb-44 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] print:mt-0 print:block print:pb-0">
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
              {input("total", "계약 금액 (원, 부가세 포함)", { inputMode: "numeric", format: formatTotal })}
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
              {empty("scope") && <Empty />}
              <textarea id="field-scope" aria-invalid={empty("scope")} rows={5} maxLength={3000} value={fields.scope} onChange={(e) => set("scope")(e.target.value)} className={`${INPUT} py-3`} />
              <span className="mt-1.5 block text-sm text-soft">한 줄에 하나씩, 개수와 파일 형식까지 적으면 나중에 다툴 일이 줄어요.</span>
            </label>
          </Card>

          <Card title="고객 (도급인)">
            {input("company", "회사명", { maxLength: 100 })}
            {input("name", "대표자명", { maxLength: 50 })}
            {biz("biz")}
            {address("address", "addressMore")}
            {input("contact", "연락처", { maxLength: 200 })}
          </Card>

          <Card title="나 (수급인)" note="한 번 적으면 다음 계약서에도 채워져요.">
            {input("myCompany", "회사명", { maxLength: 100 })}
            {input("myName", "대표자명", { maxLength: 50, note: "사업자등록증에 적힌 이름으로 적어 주세요." })}
            {biz("myBiz")}
            {address("myAddress", "myAddressMore")}
            {input("myContact", "연락처", { maxLength: 200 })}
            <BankField value={fields.bank} missing={empty("bank")} onChange={set("bank")} />
            {input("accountNo", "계좌번호", { inputMode: "numeric", maxLength: 30, placeholder: "숫자만", format: (v) => v.replace(/[^\d-]/g, "") })}
            {input("holder", "예금주", { maxLength: 50, placeholder: fields.myName, note: "비워 두면 대표자명을 써요." })}
          </Card>
        </div>

        <div className="space-y-4 lg:sticky lg:top-20 print:static">
          <div className="no-print rounded-2xl border border-line bg-raised p-5">
            <h2 className="text-xl font-bold">계약서 미리보기</h2>
            <p className="mt-1 text-sm leading-relaxed text-soft">
              아래 계약서에서 조항마다 &lsquo;고치기&rsquo;를 누르면 문장을 바꾸거나 더하고 뺄 수 있어요.
            </p>
            <button type="button" onClick={clear} className="mt-1 min-h-11 text-sm text-soft underline underline-offset-4 hover:text-foreground">
              적은 내용 지우기
            </button>
            {contract.removed.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <span className="text-soft">뺀 조항</span>
                {contract.removed.map((r) => (
                  <button key={r.key} type="button" onClick={() => putBack(r.key)} className="min-h-11 rounded-full border border-line px-4 hover:bg-tint">
                    {r.title} <span className="text-soft">다시 넣기</span>
                  </button>
                ))}
              </div>
            )}
            {stale.length > 0 && (
              <p role="status" className="mt-3 text-sm leading-relaxed text-danger">
                {stale.map((a) => `제${a.no}조`).join(", ")}는 직접 고친 뒤에 계약 내용이 바뀌었어요. 아래에서 금액과 날짜, 조 번호가 맞는지 확인해 주세요.
              </p>
            )}
            {saveFailed && (
              <p role="alert" className="mt-2 text-sm text-danger">
                이 브라우저에는 저장할 수 없어요. 창을 닫기 전에 PDF로 저장해 주세요.
              </p>
            )}
          </div>
          <div tabIndex={0} aria-label="계약서 미리보기" className="overflow-y-auto rounded-2xl border border-line lg:max-h-[max(20rem,calc(100svh-26rem))] print:max-h-none print:overflow-visible print:rounded-none print:border-0">
            <Sheet c={contract} onEdit={setEdit} />
          </div>
        </div>
      </div>
      <SaveBar contract={contract} missing={missing} name={fields.company} />
    </>
  );
}

/** 화면 맨 아래에 늘 붙어 있는 줄. 빈칸을 누르면 그 칸으로 가고, 어디서든 PDF로 저장해요 */
function SaveBar({ contract, missing, name }: { contract: Contract; missing: [FieldId, string][]; name: string }) {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const [saved, setSaved] = useState<{ url: string; file: File } | null>(null);
  const [odd, setOdd] = useState(false);
  const link = useRef<HTMLAnchorElement>(null);
  const inApp = useInApp();
  const canShare = saved !== null && typeof navigator.canShare === "function" && navigator.canShare({ files: [saved.file] });

  // 새로 만들거나 화면을 나가면 앞서 만든 파일은 비워요
  useEffect(() => {
    if (!saved) return;
    link.current?.click();
    return () => URL.revokeObjectURL(saved.url);
  }, [saved]);

  const save = async () => {
    setState("busy");
    try {
      const { contractPdf, hasOddLetter } = await import("@/lib/contract-pdf");
      const blob = await contractPdf(contract);
      const file = new File([blob], `계약서_${name.replace(/[\\/:*?"<>|\s]+/g, "_") || "디자인용역"}.pdf`, { type: "application/pdf" });
      setSaved({ url: URL.createObjectURL(blob), file });
      setOdd(hasOddLetter(contract));
      setState("idle");
    } catch (e) {
      console.error("[contract] PDF", e);
      setState("failed");
    }
  };

  return (
    <div role="region" aria-label="계약서 저장" className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-raised pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(0,0,0,0.08)]">
      <div className="mx-auto max-w-6xl space-y-2 px-4 py-3">
        {missing.length > 0 && (
          <div className="flex items-center gap-2">
            <b className="shrink-0 text-sm text-danger">빈칸 {missing.length}곳</b>
            <div className="flex min-w-0 gap-2 overflow-x-auto [scrollbar-width:none]">
              {missing.map(([id, label]) => (
                <button key={id} type="button" onClick={() => goTo(id)} className="min-h-11 shrink-0 rounded-full border border-danger px-4 text-sm font-semibold text-danger hover:bg-danger/10">
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex items-center gap-3">
          <button type="button" onClick={save} disabled={state === "busy"} className="min-h-12 flex-1 rounded-full bg-accent-dark px-6 font-semibold text-white hover:bg-accent disabled:opacity-60 sm:flex-none">
            {state === "busy" ? "PDF 만드는 중…" : missing.length ? "빈칸 두고 PDF 저장" : "PDF 저장"}
          </button>
          {canShare && (
            <button type="button" onClick={() => navigator.share({ files: [saved.file] }).catch(() => {})} className="min-h-12 shrink-0 rounded-full border border-line px-5 font-semibold hover:bg-tint">
              보내기
            </button>
          )}
          <button type="button" onClick={() => window.print()} className="hidden min-h-12 rounded-full border border-line px-5 font-semibold hover:bg-tint lg:block">
            인쇄
          </button>
        </div>
        <p role="status" className={`text-sm ${state === "failed" ? "text-danger" : "text-soft"} empty:hidden`}>
          {state === "failed" ? (
            "PDF를 만들지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요."
          ) : saved && state === "idle" ? (
            <>
              {inApp ? `${inApp} 안에서는 저장이 막힐 수 있어요. 화면 위의 안내대로 다른 브라우저에서 열어 주세요. ` : "PDF를 내려받았어요. 보이지 않으면 "}
              <a ref={link} href={saved.url} download={saved.file.name} className="inline-block py-1 font-semibold text-foreground underline underline-offset-4">
                다시 받기
              </a>
              {odd && <span className="block text-danger">한자나 이모지는 PDF에서 네모로 나와요. 한글로 바꾸거나 컴퓨터에서 인쇄해 주세요.</span>}
            </>
          ) : null}
        </p>
      </div>
    </div>
  );
}

const Empty = () => <span className="ml-2 text-sm font-semibold text-danger">미입력</span>;

/** 주소는 찾아서 고르고, 동·호수만 직접 적어요 */
function AddressField({ id, value, missing, onChange, moreId, more, onMore }: { id: FieldId; value: string; missing: boolean; onChange: (v: string) => void; moreId: FieldId; more: string; onMore: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  /** 주소 찾기를 열지 못하면 직접 적어요 */
  const [typed, setTyped] = useState(false);
  const search = () => setOpen(true);
  return (
    <div role="group" aria-label="주소">
      <label htmlFor={`field-${id}`} className="font-semibold">
        주소
      </label>
      {missing && <Empty />}
      <div className="flex gap-2">
        <input
          id={`field-${id}`}
          value={value}
          readOnly={!typed}
          maxLength={200}
          autoComplete="off"
          aria-invalid={missing}
          placeholder={typed ? "주소를 적어 주세요" : "눌러서 주소 찾기"}
          onClick={typed ? undefined : search}
          onKeyDown={(e) => {
            if (typed || e.key !== "Enter") return;
            e.preventDefault();
            search();
          }}
          onChange={(e) => onChange(e.target.value)}
          className={`${INPUT} min-w-0 flex-1 text-ellipsis ${typed ? "" : "cursor-pointer"}`}
        />
        <button type="button" onClick={search} className="mt-1.5 min-h-12 shrink-0 rounded-xl border border-line px-4 font-semibold hover:bg-tint">
          찾기
        </button>
      </div>
      {typed && <p className="mt-1.5 text-sm text-soft">주소 찾기를 열지 못했어요. 직접 적어 주세요.</p>}
      <input id={`field-${moreId}`} aria-label="상세 주소" value={more} maxLength={100} autoComplete="off" placeholder="상세 주소 (동, 호수)" onChange={(e) => onMore(e.target.value)} className={INPUT} />
      {open && (
        <AddressSearch
          onClose={() => setOpen(false)}
          onPick={(v) => {
            onChange(v);
            setTyped(false);
            setOpen(false);
            // 창이 닫힌 다음에 상세 주소로 가요
            setTimeout(() => document.getElementById(`field-${moreId}`)?.focus());
          }}
          onFail={() => {
            setOpen(false);
            setTyped(true);
          }}
        />
      )}
    </div>
  );
}

const OTHER_BANK = "직접 입력";
function BankField({ value, missing, onChange }: { value: string; missing: boolean; onChange: (v: string) => void }) {
  const [custom, setCustom] = useState(value !== "" && !BANKS.includes(value));
  return (
    <div role="group" aria-label="은행">
      <label htmlFor="field-bank" className="font-semibold">
        은행
      </label>
      {missing && <Empty />}
      <select
        id="field-bank"
        aria-invalid={missing}
        value={custom ? OTHER_BANK : value}
        onChange={(e) => {
          const other = e.target.value === OTHER_BANK;
          setCustom(other);
          onChange(other ? "" : e.target.value);
        }}
        className={INPUT}
      >
        <option value="" disabled>
          골라 주세요
        </option>
        {[...BANKS, OTHER_BANK].map((b) => (
          <option key={b}>{b}</option>
        ))}
      </select>
      {custom && <input aria-label="은행 이름" value={value} maxLength={30} autoComplete="off" placeholder="은행 이름" onChange={(e) => onChange(e.target.value)} className={INPUT} />}
    </div>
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

function Field({ id, label, note, missing, value, onChange, format, ...input }: { id: FieldId; label: string; note?: string; missing: boolean; value: string; onChange: (v: string) => void; format?: (v: string) => string } & Omit<React.ComponentProps<"input">, "id" | "value" | "onChange">) {
  return (
    <label className="block">
      <span className="font-semibold">{label}</span>
      {missing && (value.trim() ? <span className="ml-2 text-sm font-semibold text-danger">확인 필요</span> : <Empty />)}
      <input
        autoComplete="off"
        {...input}
        id={`field-${id}`}
        aria-invalid={missing}
        value={value}
        onChange={(e) => {
          // 가운데를 고칠 때 커서가 튀지 않게, 끝에 이어 적을 때만 모양을 맞춰요
          const typing = document.activeElement === e.target && e.target.type === "text" && e.target.selectionStart !== e.target.value.length;
          onChange(format && !typing ? format(e.target.value) : e.target.value);
        }}
        onBlur={() => format && format(value) !== value && onChange(format(value))}
        className={INPUT}
      />
      {note && <span className={`mt-1.5 block text-sm ${missing && value.trim() ? "text-danger" : "text-soft"}`}>{note}</span>}
    </label>
  );
}

/** 인쇄되는 계약서 */
function Sheet({ c, onEdit }: { c: Contract; onEdit: (key: string, edit: Edit | null) => void }) {
  const [open, setOpen] = useState<string | null>(null);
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
          <section key={a.key}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="break-after-avoid font-bold">
                제{a.no}조 ({a.title.trim() || a.original.title})
                {a.edited && a.key !== EXTRA && <span className="no-print ml-2 rounded-full bg-[#e7ebfd] px-2 py-0.5 text-xs font-semibold text-[#1d4ed8]">고침</span>}
              </h3>
              {/* 누르는 넓이는 44px로 두고, 글줄 간격은 벌어지지 않게 해요 */}
              <button
                type="button"
                aria-expanded={open === a.key}
                aria-label={`제${a.no}조 ${open === a.key ? "고치기 마치기" : "고치기"}`}
                onClick={() => setOpen(open === a.key ? null : a.key)}
                className="no-print -my-3 min-h-11 shrink-0 px-2 font-semibold text-[#1d4ed8] underline-offset-4 hover:underline"
              >
                {open === a.key ? "완료" : "고치기"}
              </button>
            </div>
            {a.stale && (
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
            {open === a.key && (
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
        {!c.articles.some((a) => a.key === EXTRA) && (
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

function Table({ title, rows }: { title?: string; rows: [string, string][] }) {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      {title && <caption className="pb-1 text-left font-semibold">{title}</caption>}
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k}>
            <th scope="row" className="w-28 border border-[#bbb] bg-[#f4f4f4] px-2 py-1.5 align-top font-medium">
              {k}
            </th>
            <td className={`border border-[#bbb] px-2 py-1.5 break-words ${v.includes("\u00a0") ? "bg-[#fdecec] text-[#c62828] print:bg-transparent print:text-inherit" : ""}`}>{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
