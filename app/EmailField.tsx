"use client";

import { useEffect, useId, useRef, useState } from "react";
import { similarDomain } from "@/lib/join";

const DOMAINS = ["gmail.com", "naver.com", "daum.net", "hanmail.net", "kakao.com", "nate.com", "icloud.com", "outlook.com"];
const CUSTOM = "직접 입력";
const BOX = "min-h-12 min-w-0 rounded-xl border border-line px-4 text-base outline-none focus:border-accent aria-invalid:border-danger";

type Parts = { id: string; pick: string; custom: string };
const domainOf = (v: Parts) => (v.pick === CUSTOM ? v.custom : v.pick).trim();
const parse = (email: string): Parts => {
  const at = email.indexOf("@");
  if (at < 0) return { id: email, pick: "", custom: "" };
  const domain = email.slice(at + 1).toLowerCase();
  if (!domain) return { id: email.slice(0, at), pick: "", custom: "" };
  const known = DOMAINS.includes(domain);
  return { id: email.slice(0, at), pick: known ? domain : CUSTOM, custom: known ? "" : domain };
};

/** 아이디만 적고 뒷부분은 골라요. 합친 주소가 name으로 전송돼요. 주소를 통째로 붙여넣어도 알아서 나눠요 */
export default function EmailField({ name, label, note, defaultValue = "", background = "bg-raised", username, error, onValue }: { name: string; label: string; note?: string; defaultValue?: string; background?: string; username?: boolean; error?: string; onValue?: (email: string) => void }) {
  const [v, setParts] = useState(() => parse(defaultValue));
  const noteId = useId();
  const pick = useRef<HTMLSelectElement>(null);
  const [resets, setResets] = useState(0);

  // 로그인이나 저장을 누르면 브라우저가 고르는 칸을 "선택"으로 되돌려요. 골랐던 뒷부분을 다시 보여줘요
  useEffect(() => {
    const form = pick.current?.form;
    if (!form) return;
    const again = () => setResets((n) => n + 1);
    form.addEventListener("reset", again);
    return () => form.removeEventListener("reset", again);
  }, []);
  const domain = domainOf(v);
  const setV = (next: Parts) => {
    setParts(next);
    // 덜 적은 주소도 그대로 알려서, 어디가 빠졌는지 말해 줄 수 있게 해요
    const end = domainOf(next);
    onValue?.(next.id || end ? `${next.id.trim()}@${end}` : "");
  };
  const setId = (text: string) => setV(text.includes("@") ? parse(text.trim()) : { ...v, id: text });
  const guess = v.pick === CUSTOM ? similarDomain(v.custom, DOMAINS) : "";
  const state = { "aria-invalid": Boolean(error), "aria-describedby": noteId };

  return (
    <div role="group" aria-label={label}>
      <span aria-hidden className="font-semibold">{label}</span>
      <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
        <input
          {...state}
          aria-label={`${label} 아이디`}
          required
          maxLength={200}
          value={v.id}
          onChange={(e) => setId(e.target.value)}
          pattern="[^\s@]+"
          title="@ 앞부분만 적어 주세요."
          placeholder="아이디"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoComplete={username ? "off" : "email"}
          className={`${BOX} ${background}`}
        />
        <span aria-hidden className="text-soft">@</span>
        <select key={resets} ref={pick} {...state} aria-label={`${label} 뒷부분`} required value={v.pick} onChange={(e) => setV({ ...v, pick: e.target.value })} className={`${BOX} ${background}`}>
          <option value="" disabled>
            선택
          </option>
          {[...DOMAINS, CUSTOM].map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        {v.pick === CUSTOM && (
          <input
            {...state}
            aria-label={`${label} 뒷부분 직접 입력`}
            required
            value={v.custom}
            onChange={(e) => setV({ ...v, custom: e.target.value })}
            pattern="[^\s@]+\.[^\s@]+"
            title="예: mystudio.com"
            placeholder="mystudio.com"
            inputMode="url"
            autoCapitalize="none"
            autoComplete="off"
            className={`${BOX} ${background} col-span-3`}
          />
        )}
      </div>
      {/* 서버로 가는 전체 주소. 브라우저의 비밀번호 저장도 아이디만이 아니라 이 주소를 기억해요 */}
      <input
        type="text"
        name={name}
        aria-hidden
        tabIndex={-1}
        value={v.id && domain ? `${v.id.trim()}@${domain}` : ""}
        onChange={(e) => setId(e.target.value)}
        autoComplete={username ? "username" : "off"}
        className="sr-only"
      />
      {guess && (
        <p className="mt-1.5 text-sm">
          혹시 <b>{guess}</b>인가요?{" "}
          <button type="button" onClick={() => setV({ ...v, pick: guess, custom: "" })} className="min-h-11 px-1 font-semibold text-accent-dark underline underline-offset-4">
            바꾸기
          </button>
        </p>
      )}
      <p id={noteId} aria-live="polite" className={`mt-1.5 text-sm ${error ? "font-medium text-danger" : "text-soft"}`}>
        {error || note}
      </p>
    </div>
  );
}
