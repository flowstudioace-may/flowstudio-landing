"use client";

import { useEffect, useRef, useState } from "react";

type Picked = { roadAddress: string; jibunAddress: string; address: string; buildingName: string; apartment: string };
type Postcode = new (o: { oncomplete: (d: Picked) => void; width: string; height: string }) => { embed: (el: HTMLElement) => void };
declare global {
  interface Window {
    kakao?: { Postcode?: Postcode };
  }
}

// 카카오 우편번호 서비스. 열쇠 없이 무료로 쓰고, 주소 찾기를 눌렀을 때만 불러와요
const SRC = "https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
let loading: Promise<Postcode> | null = null;
function load(): Promise<Postcode> {
  loading ??= new Promise<Postcode>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SRC;
    s.onload = () => (window.kakao?.Postcode ? resolve(window.kakao.Postcode) : reject(new Error("Postcode")));
    s.onerror = reject;
    document.head.append(s);
  }).catch((e) => {
    loading = null; // 다음에 누르면 다시 불러와요
    throw e;
  });
  return loading;
}

/** 주소 찾기 창. 고르면 주소를 돌려주고, 열지 못하면 onFail을 불러서 직접 적게 해요 */
export default function AddressSearch({ onPick, onFail, onClose }: { onPick: (address: string) => void; onFail: () => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const act = useRef({ onPick, onFail });
  useEffect(() => {
    act.current = { onPick, onFail };
  });

  useEffect(() => {
    const d = dialog.current;
    const el = box.current;
    d?.showModal();
    let alive = true;
    load().then(
      (Postcode) => {
        if (!alive || !el) return;
        el.replaceChildren();
        new Postcode({
          width: "100%",
          height: "100%",
          oncomplete: (r) => {
            const building = r.apartment === "Y" && r.buildingName ? ` (${r.buildingName})` : "";
            act.current.onPick((r.roadAddress || r.jibunAddress || r.address) + building);
          },
        }).embed(el);
        setReady(true);
      },
      () => alive && act.current.onFail(),
    );
    return () => {
      alive = false;
      d?.close();
    };
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby="address-title" onCancel={(e) => { e.preventDefault(); onClose(); }} className="no-print m-auto w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-3xl bg-white text-[#252525] shadow-2xl backdrop:bg-black/50">
      <div className="flex items-center justify-between py-2 pr-2 pl-5">
        <h2 id="address-title" className="text-lg font-bold">
          주소 찾기
        </h2>
        <button type="button" onClick={onClose} className="min-h-11 px-4 font-semibold">
          닫기
        </button>
      </div>
      {!ready && <p className="px-5 py-3 text-sm">주소 찾기를 여는 중이에요…</p>}
      <div ref={box} className="h-[min(65dvh,30rem)]" />
    </dialog>
  );
}
