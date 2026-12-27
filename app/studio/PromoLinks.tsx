"use client";

import { useState } from "react";
import { PROMO_LINKS, promoPath, type Landing } from "@/lib/utm";
import CopyLink from "./CopyLink";

/** 보여줄 페이지를 고르고, 올릴 곳에 맞는 홍보 링크를 복사해요 */
export default function PromoLinks({ landings }: { landings: Landing[] }) {
  const [picked, setPicked] = useState(0);
  return (
    <>
      <label className="mt-4 block">
        <span className="font-semibold">보여줄 페이지</span>
        <select value={picked} onChange={(e) => setPicked(Number(e.target.value))} className="mt-1.5 min-h-12 w-full rounded-xl border border-line bg-background px-4 text-base outline-none focus:border-accent">
          {landings.map((l, i) => (
            <option key={l.path} value={i}>
              {l.label}
            </option>
          ))}
        </select>
      </label>
      <ul className="mt-3 divide-y divide-line">
        {PROMO_LINKS.map((p) => (
          <li key={p.label} className="flex items-center justify-between gap-3 py-2">
            <span>{p.label}</span>
            {/* 페이지를 바꾸면 "복사했어요"가 남지 않게 새로 그려요 */}
            <CopyLink key={picked} path={promoPath(p, landings[picked])} label="링크 복사" what={p.label} />
          </li>
        ))}
      </ul>
    </>
  );
}
