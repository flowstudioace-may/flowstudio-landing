"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Contract } from "@/lib/contract";
import SignaturePad from "../../SignaturePad";
import SaveBar from "../../studio/contract/SaveBar";
import Sheet from "../../studio/contract/Sheet";
import { sendCode, signContract } from "../actions";

const INPUT = "mt-1.5 min-h-12 w-full rounded-xl border border-line bg-background px-4 outline-none focus:border-accent";

export default function SignForm({ id, contract, signed, email }: { id: string; contract: Contract; signed: boolean; email: string }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [sign, setSign] = useState("");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [codeMessage, setCodeMessage] = useState("");
  /** 인증번호를 보낸 시각. 10분 동안 쓸 수 있고, 1분 뒤에 다시 받을 수 있어요 */
  const [sentAt, setSentAt] = useState(0);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!sentAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [sentAt]);
  const passed = sentAt ? Math.max(0, Math.floor((now - sentAt) / 1000)) : 0;
  const left10 = sentAt ? Math.max(0, 600 - passed) : 0;
  const again = sentAt ? Math.max(0, 60 - passed) : 0;

  const getCode = async () => {
    setBusy(true);
    setCodeMessage("보내는 중이에요…");
    const r = await sendCode(id).catch(() => ({ ok: false, message: "보내지 못했어요. 다시 눌러 주세요." }));
    setCodeMessage(r.message);
    if (r.ok) {
      setSentAt(Date.now());
      setNow(Date.now());
      document.getElementById("sign-code")?.focus();
    }
    setBusy(false);
  };

  const left = [code.length !== 6 && "인증번호 6자리", !name.trim() && "이름", !sign && "서명", !agree && "동의 표시"].filter(Boolean);

  const run = async (job: () => Promise<{ ok: boolean; message: string }>, after?: () => void) => {
    setBusy(true);
    const r = await job().catch(() => ({ ok: false, message: "처리하지 못했어요. 다시 눌러 주세요." }));
    setMessage(r.message);
    if (r.ok) after?.();
    setBusy(false);
  };

  return (
    <>
      <h1 className="no-print text-3xl font-bold">{signed ? "서명이 끝난 계약서" : "계약서 서명"}</h1>
      <p className="no-print mt-2 leading-relaxed text-soft">
        {signed ? "아래의 ‘PDF 저장’을 눌러 보관해 주세요." : "고객님은 ‘도급인’이에요. 디자이너(수급인)의 서명은 이미 들어가 있어요. 계약서를 끝까지 읽고 맨 아래에서 서명하면 ‘도급인’ 자리에 들어가요."}
      </p>
      {!signed && (
        <a href="#sign-here" className="no-print mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
          서명하러 가기 ↓
        </a>
      )}
      <div className="mt-6 overflow-hidden rounded-2xl border border-line print:mt-0 print:rounded-none print:border-0">
        <Sheet c={contract} />
      </div>

      {!signed && (
        <section id="sign-here" className="no-print mt-6 scroll-mt-20 space-y-4 rounded-2xl border border-line bg-raised p-5">
          <h2 className="text-xl font-bold">서명하기</h2>
          <div>
            <p className="leading-relaxed">본인 확인을 위해 {email}로 인증번호를 보내요.</p>
            <button type="button" disabled={busy || again > 0} onClick={getCode} className="mt-2 min-h-12 rounded-full border border-line px-5 font-semibold hover:bg-tint disabled:opacity-60">
              {again > 0 ? `다시 받기 (${again}초 뒤)` : sentAt ? "인증번호 다시 받기" : "인증번호 받기"}
            </button>
            <p role="status" className="mt-2 rounded-xl bg-tint px-4 py-3 leading-relaxed empty:hidden">{codeMessage}</p>
            {sentAt > 0 && (
              <p className={`mt-2 font-semibold tabular-nums ${left10 ? "" : "text-danger"}`}>
                {left10 ? `남은 시간 ${Math.floor(left10 / 60)}:${String(left10 % 60).padStart(2, "0")}` : "인증번호 시간이 지났어요. 다시 받아 주세요."}
              </p>
            )}
          </div>
          <label className="block">
            <span className="font-semibold">인증번호 6자리</span>
            <input id="sign-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className={INPUT} />
          </label>
          <label className="block">
            <span className="font-semibold">서명하는 분 이름</span>
            <input autoComplete="name" maxLength={50} value={name} onChange={(e) => setName(e.target.value)} className={INPUT} />
          </label>
          <SignaturePad label="서명" onChange={setSign} />
          <label className="flex gap-3 leading-relaxed">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 size-5 shrink-0" />
            <span>
              계약서를 읽었고, 전자서명으로 계약하는 데 동의해요. 확인을 위해 이름, 이메일, 서명, 서명 시각, IP 주소, 브라우저 정보를 저장해요. (
              <a href="/privacy" target="_blank" className="underline underline-offset-4">
                개인정보처리방침
              </a>
              )
            </span>
          </label>
          <button
            type="button"
            disabled={busy || left.length > 0}
            onClick={() => run(() => signContract(id, { code, name, sign, agree }), () => router.refresh())}
            className="min-h-12 w-full rounded-full bg-accent-dark px-6 font-semibold text-white hover:bg-accent disabled:opacity-60"
          >
            서명하기
          </button>
          {left.length > 0 && <p className="text-sm text-soft">남은 것: {left.join(", ")}</p>}
          <p role="status" className="empty:hidden">{message}</p>
        </section>
      )}
      {signed && <SaveBar contract={contract} name="서명완료" sticky />}
    </>
  );
}
