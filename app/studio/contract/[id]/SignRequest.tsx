"use client";

import { useCallback, useEffect, useState } from "react";
import type { Contract } from "@/lib/contract";
import SignaturePad from "../../../SignaturePad";
import { createSignRequest, listSignRequests, voidSignRequest, type SignRequestRow } from "../sign-actions";

const day = (v: string) => new Date(v).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" });

/** 디자이너가 먼저 서명하고 고객에게 서명 링크를 보내요 */
export default function SignRequest({ quoteId, contract, missing }: { quoteId: string; contract: Contract; missing: number }) {
  const [state, setState] = useState<{ ready: boolean; rows: SignRequestRow[]; to?: string } | null>(null);
  /** 보내기 전 확인 중인지, 취소를 확인 중인 링크 */
  const [checking, setChecking] = useState(false);
  const [voiding, setVoiding] = useState("");
  const amount = contract.summary.find(([k]) => k === "계약 금액")?.[1];
  const [sign, setSign] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const load = useCallback(() => listSignRequests(quoteId).then(setState).catch(() => setState({ ready: false, rows: [] })), [quoteId]);
  useEffect(() => {
    load();
  }, [load]);

  const send = async () => {
    setChecking(false);
    setBusy(true);
    const r = await createSignRequest(quoteId, contract, sign).catch(() => ({ ok: false as const, message: "보내지 못했어요. 다시 눌러 주세요." }));
    setMessage(!r.ok ? r.message : r.mailed ? `고객에게 메일을 보냈어요. 링크: ${r.link}` : `메일을 보내지 못했어요. 이 링크를 직접 전해 주세요: ${r.link}`);
    await load();
    setBusy(false);
  };

  return (
    <section className="rounded-2xl border border-line bg-raised p-5">
      <h2 className="text-xl font-bold">전자서명 받기</h2>
      {!state ? (
        <p className="mt-2 text-soft">확인하는 중이에요…</p>
      ) : !state.ready ? (
        <p className="mt-2 text-soft">전자서명은 준비 중이에요. PDF로 저장해서 서명을 받아 주세요.</p>
      ) : (
        <>
          <p className="mt-1 text-sm leading-relaxed text-soft">
            링크를 만들면 지금 계약서(사업자번호, 주소, 계좌 포함)와 내 서명이 서버에 저장돼요. 만든 뒤에는 내용을 고칠 수 없어서, 고치려면 취소하고 새로 만드세요.
          </p>
          <div className="mt-3">
            <SignaturePad label="내 서명" onChange={setSign} />
          </div>
          {checking && sign && missing === 0 ? (
            <div role="group" aria-label="보내기 확인" className="mt-3 rounded-xl bg-tint p-4">
              <p className="font-semibold">이대로 보낼까요?</p>
              <dl className="mt-2 space-y-1 text-sm">
                <div><dt className="inline text-soft">받는 사람 </dt><dd className="inline font-semibold break-all">{state.to ?? "확인하지 못했어요"}</dd></div>
                <div><dt className="inline text-soft">계약 금액 </dt><dd className="inline font-semibold">{amount}</dd></div>
              </dl>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={send} disabled={!state.to} className="min-h-12 flex-1 rounded-full bg-accent-dark px-6 font-semibold text-white hover:bg-accent disabled:opacity-60">
                  보내기
                </button>
                <button type="button" onClick={() => setChecking(false)} className="min-h-12 rounded-full border border-line bg-raised px-5 font-semibold">
                  돌아가기
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setChecking(true)} disabled={busy || !sign || missing > 0} className="mt-3 min-h-12 w-full rounded-full bg-accent-dark px-6 font-semibold text-white hover:bg-accent disabled:opacity-60">
              {busy ? "보내는 중…" : "서명하고 고객에게 보내기"}
            </button>
          )}
          {!sign && <p className="mt-2 text-sm text-soft">위 칸에 내 서명을 하면 보낼 수 있어요.</p>}
          {missing > 0 && <p className="mt-2 text-sm text-danger">빈칸 {missing}곳을 먼저 채워 주세요.</p>}
          <p role="status" className="mt-2 text-sm break-all empty:hidden">{message}</p>
          <ul className="mt-3 divide-y divide-line">
            {state.rows.map((r) => {
              const open = !r.signed_at && !r.voided_at && new Date(r.expires_at) > new Date();
              return (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <span>
                    {day(r.created_at)} · {r.signed_at ? `서명 완료 ${day(r.signed_at)}` : r.voided_at ? "취소함" : open ? "서명 기다리는 중" : "기간 지남"}
                  </span>
                  <span className="flex gap-3">
                    {!r.voided_at && (
                      <a href={`/sign/${r.id}`} target="_blank" className="inline-flex min-h-11 items-center underline underline-offset-4">
                        열기
                      </a>
                    )}
                    {open && voiding !== r.id && (
                      <button type="button" onClick={() => setVoiding(r.id)} className="min-h-11 text-danger underline underline-offset-4">
                        취소
                      </button>
                    )}
                    {open && voiding === r.id && (
                      <>
                        <span className="self-center">링크를 닫을까요?</span>
                        <button type="button" onClick={() => voidSignRequest(r.id).then(load)} className="min-h-11 font-semibold text-danger underline underline-offset-4">
                          닫기
                        </button>
                        <button type="button" onClick={() => setVoiding("")} className="min-h-11 underline underline-offset-4">
                          그대로 두기
                        </button>
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
