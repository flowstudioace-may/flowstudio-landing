"use client";

import Link from "next/link";
import { Fragment, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  ACCOUNT_FORMATS,
  BANKS,
  CONTRACT_NOTICE,
  FIELDS,
  MY_FIELDS,
  OPTIONS,
  accountError,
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
  type Choices,
  type ContractSeed,
  type Edit,
  type Edits,
  type FieldId,
  type Fields,
} from "@/lib/contract";
import InAppNotice from "../../../InAppNotice";
import OptionList from "../OptionList";
import SaveBar from "../SaveBar";
import Sheet from "../Sheet";
import AddressSearch from "./AddressSearch";
import SignRequest from "./SignRequest";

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
const isMissing = (f: Fields, k: FieldId) => (k === "total" ? !toWon(f.total) : !f[k].trim() || ((k === "biz" || k === "myBiz") && Boolean(bizError(f[k]))) || (k === "accountNo" && Boolean(accountError(f))));

/** 그 칸으로 데려가서 바로 적을 수 있게 해요 */
const goToField = (id: string) => {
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

  /** 미리보기에서 고친 문장, 뺀 조항, 특약만 되돌려요. 빈칸과 조항 켜고 끄기는 그대로예요 */
  const resetEdits = () => {
    if (!window.confirm("계약서에서 고친 문장, 뺀 조항, 특약을 원래대로 돌릴까요? 왼쪽에 적은 내용은 그대로예요.")) return;
    setEdits({});
    setEdited(true);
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
        <div className="mt-2 grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-6">
          <div>
            <h1 className="text-3xl font-bold">계약서 쓰기</h1>
            <p className="mt-2 leading-relaxed text-soft">
          견적 내용을 옮겨 뒀어요. 빈칸을 채우고 필요한 조항을 켠 다음, 화면 아래의 ‘PDF 저장’을 누르세요. 적은 내용은 이 브라우저에만 저장해요. 전자서명 링크를 만들 때만 서버에 저장해요.
            </p>
          </div>
          <p className="rounded-2xl bg-tint px-5 py-4 leading-relaxed">
            <b>Beta라서 무료로 제공해요.</b> {CONTRACT_NOTICE}
          </p>
        </div>
        <InAppNotice todo="PDF 저장이" className="mt-4 max-w-2xl" />
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(22rem,30rem)_minmax(0,1fr)] print:mt-0 print:block">
        <div className="no-print space-y-4">
          <Card title="조항 켜고 끄기" note="바꾸면 계약서와 조 번호가 바로 바뀌어요.">
            <OptionList
              options={options}
              autoBond={choices.bond === null}
              onChange={(id, on) => {
                setChoices((c) => ({ ...c, [id]: on }));
                setEdited(true);
              }}
            />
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
            <AccountField
              bank={fields.bank}
              value={fields.accountNo}
              free={Boolean(fields.accountFree)}
              missing={empty("accountNo")}
              error={accountError(fields)}
              onChange={set("accountNo")}
              onFree={(on) => set("accountFree")(on ? "1" : "")}
            />
            {input("holder", "예금주", { maxLength: 50, placeholder: fields.myName, note: "비워 두면 대표자명을 써요." })}
          </Card>

          <button type="button" onClick={clear} className="min-h-11 text-sm text-soft underline underline-offset-4 hover:text-foreground">
            전부 지우고 처음부터 (저장한 내 정보 포함)
          </button>
        </div>

        <section aria-label="계약서 미리보기" className="flex flex-col overflow-hidden rounded-2xl border border-line bg-raised lg:sticky lg:top-20 lg:h-[max(32rem,calc(100svh-10.5rem))] print:static print:block print:h-auto print:overflow-visible print:rounded-none print:border-0">
          <div className="no-print max-h-[45%] shrink-0 overflow-y-auto border-b border-line px-5 py-3">
            <h2 className="text-lg font-bold">계약서 미리보기</h2>
            <p className="mt-1 text-sm leading-relaxed text-soft">
              아래 계약서에서 조항마다 &lsquo;고치기&rsquo;를 누르면 문장을 바꾸거나 더하고 뺄 수 있어요.
            </p>
            <div className="flex flex-wrap items-center gap-x-5">
              <button type="button" onClick={resetEdits} disabled={Object.keys(edits).length === 0} className="min-h-11 text-sm text-soft underline underline-offset-4 hover:text-foreground disabled:opacity-40">
                고친 문장 되돌리기
              </button>
              <a href="#sign-request" className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
                전자서명으로 보내기 ↓
              </a>
            </div>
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
          <div tabIndex={0} aria-label="계약서 본문" className="min-h-0 flex-1 overflow-y-auto bg-white print:overflow-visible">
            <div className="mx-auto max-w-4xl print:max-w-none">
              <Sheet c={contract} onEdit={setEdit} />
            </div>
          </div>
        </section>
      </div>
      <div id="sign-request" className="no-print mx-auto mt-6 max-w-3xl scroll-mt-20 pb-44">
        <SignRequest quoteId={seed.quoteId} contract={contract} missing={missing.length} />
      </div>
      <SaveBar wide contract={contract} missing={missing} name={fields.company} onMissing={goToField} />
    </>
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

/** 은행마다 정해진 자릿수대로 칸을 나눠요. 한 칸을 채우면 다음 칸으로 넘어가요 */
function AccountField({ bank, value, free, missing, error, onChange, onFree }: { bank: string; value: string; free: boolean; missing: boolean; error: string; onChange: (v: string) => void; onFree: (on: boolean) => void }) {
  const format = ACCOUNT_FORMATS[bank];
  const split = format && !free;
  const digits = value.replace(/\D/g, "");
  const typed = value.split("-");
  const parts = !split
    ? []
    : typed.length === format.length && typed.every((p, i) => p.length <= format[i])
      ? typed
      : format.map((len, i) => {
          const from = format.slice(0, i).reduce((a, b) => a + b, 0);
          return digits.slice(from, from + len);
        });
  const box = (i: number) => document.getElementById(i ? `field-accountNo-${i}` : "field-accountNo");
  const join = (next: string[]) => onChange(next.some(Boolean) ? next.join("-") : "");
  /** i번째 칸부터 차례로 채우고, 다음에 적을 칸으로 가요 */
  const fill = (i: number, text: string) => {
    const next = [...parts];
    let rest = text;
    let at = i;
    do {
      next[at] = rest.slice(0, format[at]);
      rest = rest.slice(format[at]);
      at++;
    } while (rest && at < format.length);
    join(next);
    const last = at - 1;
    if (next[last].length === format[last]) box(Math.min(at, format.length - 1))?.focus();
    else box(last)?.focus();
  };

  return (
    <div role="group" aria-label="계좌번호">
      <label htmlFor="field-accountNo" className="font-semibold">
        계좌번호
      </label>
      {missing && (digits ? <span className="ml-2 text-sm font-semibold text-danger">확인 필요</span> : <Empty />)}
      {split ? (
        <div className="flex items-center gap-1.5">
          {format.map((len, i) => (
            <Fragment key={`${bank}-${i}`}>
              {i > 0 && <span aria-hidden className="mt-1.5 text-soft">-</span>}
              <input
                id={i ? `field-accountNo-${i}` : "field-accountNo"}
                aria-label={`계좌번호 ${i + 1}번째 칸, ${len}자리`}
                aria-invalid={missing}
                inputMode="numeric"
                autoComplete="off"
                placeholder={"0".repeat(len)}
                value={parts[i]}
                onChange={(e) => fill(i, e.target.value.replace(/\D/g, "").slice(0, len))}
                onPaste={(e) => {
                  const text = e.clipboardData.getData("text").replace(/\D/g, "");
                  if (!text) return;
                  e.preventDefault();
                  fill(i, text);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !parts[i] && i > 0) {
                    e.preventDefault();
                    box(i - 1)?.focus();
                  }
                }}
                style={{ flexGrow: len, flexBasis: 0 }}
                className={`${INPUT} min-w-0 px-1 text-center tabular-nums placeholder:opacity-30`}
              />
            </Fragment>
          ))}
        </div>
      ) : (
        <input
          id="field-accountNo"
          aria-invalid={missing}
          inputMode="numeric"
          autoComplete="off"
          maxLength={30}
          placeholder="숫자만"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^\d-]/g, ""))}
          className={INPUT}
        />
      )}
      {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
      {format && (
        <label className="mt-2 flex min-h-11 items-center gap-2 text-sm text-soft">
          <input type="checkbox" checked={free} onChange={(e) => onFree(e.target.checked)} className="size-4" />
          내 계좌는 자릿수가 달라요 (한 칸에 적기)
        </label>
      )}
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
