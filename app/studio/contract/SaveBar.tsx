"use client";

import { useEffect, useRef, useState } from "react";
import type { Contract } from "@/lib/contract";
import { useInApp } from "../../InAppNotice";

/**
 * 화면 맨 아래에 늘 붙어 있는 줄. 빈칸을 누르면 그 칸으로 가고, 어디서든 PDF로 저장해요.
 * sticky: 푸터를 가리지 않게, 화면 끝까지 내리면 푸터 위에 멈춰요
 */
export default function SaveBar({ contract, name, label = "PDF 저장", missing = [], onMissing, onSaved, sticky, wide }: { contract: Contract; name: string; label?: string; missing?: [string, string][]; onMissing?: (id: string) => void; onSaved?: () => void; sticky?: boolean; wide?: boolean }) {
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
      onSaved?.();
      setState("idle");
    } catch (e) {
      console.error("[contract] PDF", e);
      setState("failed");
    }
  };

  return (
    <div role="region" aria-label="계약서 저장" className={`no-print ${sticky ? "sticky" : "fixed inset-x-0"} bottom-0 z-30 border-t border-line bg-raised pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(0,0,0,0.08)]`}>
      <div className={`mx-auto space-y-2 px-4 py-3 ${sticky ? "max-w-3xl" : wide ? "max-w-[96rem]" : "max-w-6xl"}`}>
        <div className={wide ? "space-y-2 lg:flex lg:items-center lg:gap-4 lg:space-y-0" : "space-y-2"}>
        {missing.length > 0 && (
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <b className="shrink-0 text-sm text-danger">빈칸 {missing.length}곳</b>
            <div className="flex min-w-0 gap-2 overflow-x-auto [scrollbar-width:none]">
              {missing.map(([id, label]) => (
                <button key={id} type="button" onClick={() => onMissing?.(id)} className="min-h-11 shrink-0 rounded-full border border-danger px-4 text-sm font-semibold text-danger hover:bg-danger/10">
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className={`flex items-center gap-3 ${wide ? "lg:ml-auto lg:shrink-0" : ""}`}>
          <button type="button" onClick={save} disabled={state === "busy"} className="min-h-12 flex-1 rounded-full bg-accent-dark px-6 font-semibold text-white hover:bg-accent disabled:opacity-60 sm:flex-none">
            {state === "busy" ? "PDF 만드는 중…" : missing.length ? "빈칸 두고 PDF 저장" : label}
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
