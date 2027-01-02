"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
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
      <div className="mt-6 overflow-hidden rounded-2xl border border-line print:mt-0 print:rounded-none print:border-0">
        <Sheet c={contract} />
      </div>

      {!signed && (
        <section className="no-print mt-6 space-y-4 rounded-2xl border border-line bg-raised p-5">
          <h2 className="text-xl font-bold">서명하기</h2>
          <div>
            <p className="leading-relaxed">본인 확인을 위해 {email}로 인증번호를 보내요.</p>
            <button type="button" disabled={busy} onClick={() => run(() => sendCode(id))} className="mt-2 min-h-12 rounded-full border border-line px-5 font-semibold hover:bg-tint disabled:opacity-60">
              인증번호 받기
            </button>
          </div>
          <label className="block">
            <span className="font-semibold">인증번호 6자리</span>
            <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className={INPUT} />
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
