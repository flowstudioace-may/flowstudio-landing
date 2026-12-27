"use client";

import { useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/copy";
import { externalUrl, inAppName } from "@/lib/in-app";

const noop = () => () => {};

/** 앱 안에서 열렸으면 그 앱의 이름. 서버에서는 알 수 없어서 빈 글자예요 */
export const useInApp = () => useSyncExternalStore(noop, () => inAppName(navigator.userAgent), () => "");

/** 앱 안에서 막히는 일(todo)을 할 때 다른 브라우저로 안내해요. 일반 브라우저에서는 나오지 않아요 */
export default function InAppNotice({ todo, className = "" }: { todo: string; className?: string }) {
  const app = useInApp();
  const [copied, setCopied] = useState<boolean | null>(null);
  if (!app) return null;
  const open = externalUrl(location.href, navigator.userAgent);
  return (
    <div role="note" className={`rounded-2xl bg-tint p-5 leading-relaxed ${className}`}>
      <p className="font-bold">
        {app} 안에서는 {todo} 안 돼요
      </p>
      <p className="mt-1 text-sm">크롬이나 사파리에서 이 화면을 열어 주세요.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {open && (
          <a href={open} className="inline-flex min-h-12 items-center rounded-full bg-accent-dark px-5 font-semibold text-white hover:bg-accent">
            다른 브라우저로 열기
          </a>
        )}
        <button type="button" onClick={async () => setCopied(await copyText(location.href))} className="min-h-12 rounded-full border border-line px-5 font-semibold hover:bg-background">
          {copied ? "복사했어요" : "주소 복사"}
        </button>
      </div>
      <p role="status" className="mt-2 text-sm text-soft">
        {copied === false ? "복사하지 못했어요. 화면 위의 주소를 길게 눌러 복사해 주세요." : "열리지 않으면 주소를 복사해서 크롬이나 사파리에 붙여넣어 주세요."}
      </p>
    </div>
  );
}
