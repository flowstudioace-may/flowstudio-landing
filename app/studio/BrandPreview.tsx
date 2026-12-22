import type { ReactNode } from "react";
import { brandStyle } from "@/lib/brand";
import { defaultGreeting } from "@/lib/studio";

/** 고객이 볼 화면을 작게 미리 보여줘요 */
export default function BrandPreview({ name, designer, greeting, color, logo }: { name: ReactNode; designer: string; greeting: string; color: string; logo: string }) {
  return (
    <div role="img" aria-label="견적 화면 미리보기" style={brandStyle(color.toLowerCase())} className="overflow-hidden rounded-2xl bg-[#07080b] text-white">
      <div className="flex h-14 items-center gap-3 border-b border-white/10 px-4">
        {logo && (
          <span className="grid h-9 place-items-center rounded-lg bg-white px-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- 방금 고른 그림이에요 */}
            <img src={logo} alt="" className="h-6 max-w-28 object-contain" />
          </span>
        )}
        <span className="truncate font-bold">{name}</span>
      </div>
      <div
        className="space-y-3 p-4"
        style={{ background: "linear-gradient(to top, color-mix(in srgb, var(--wave-back, #2f54ff) var(--preview-glow, 45%), transparent), transparent 80%)" }}
      >
        <p className="max-w-[85%] rounded-2xl rounded-tl-sm bg-tint px-4 py-3 leading-relaxed">{greeting || defaultGreeting(designer || "○○")}</p>
        <p className="ml-auto w-fit rounded-2xl rounded-tr-sm bg-mine px-4 py-3">홈페이지가 필요해요</p>
        <p className="ml-auto w-fit rounded-full bg-accent px-5 py-2.5 font-semibold">견적 받을게요</p>
      </div>
    </div>
  );
}
