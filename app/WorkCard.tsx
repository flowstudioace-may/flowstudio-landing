import Image from "next/image";
import type { Work } from "@/lib/portfolio";

// 포트폴리오 정사각형 타일 하나
// 마우스를 올리면 긴 사이트 화면이 위에서 아래로 천천히 스크롤되고, 아래에 이름이 나타나요.
// (마우스가 없는 휴대폰에서는 이름이 늘 보여요)
export default function WorkCard({ work, priority = false }: { work: Work; priority?: boolean }) {
  const ratio = work.h / work.w;
  // 화면이 길수록 스크롤 시간을 길게 (최소 6초)
  const duration = Math.max(6, Math.round((ratio - 1) * 6));
  const alt = `${work.kr} 사이트 화면`;
  const sizes = "(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 640px";

  return (
    <article className="work-card group relative">
      {work.fg ? (
        <div className="shot layer">
          <div className="kv">
            <Image className="kv-bg" src={work.img} alt={alt} width={work.w} height={work.h} sizes={sizes} priority={priority} />
            <Image className="kv-fg" src={work.fg} alt="" aria-hidden width={1600} height={419} sizes={sizes} />
          </div>
        </div>
      ) : (
        <div className="shot scroll" style={{ "--dur": `${duration}s` } as React.CSSProperties}>
          <Image src={work.img} alt={alt} width={work.w} height={work.h} sizes={sizes} priority={priority} />
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-5 pt-16 text-white transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0">
        <div>
          <p className="font-[family-name:var(--font-display)] font-bold tracking-[0.06em]">{work.en}</p>
          <p className="mt-0.5 text-sm text-white/70">{work.kr}</p>
        </div>
        <span className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
          {work.category}
        </span>
      </div>
    </article>
  );
}
