import Image from "next/image";
import type { Work } from "@/lib/portfolio";

// 포트폴리오 카드 하나
// 마우스를 올리면 긴 사이트 화면이 위에서 아래로 천천히 스크롤돼요.
export default function WorkCard({ work, priority = false }: { work: Work; priority?: boolean }) {
  const ratio = work.h / work.w;
  // 화면이 길수록 스크롤 시간을 길게 (최소 6초)
  const duration = Math.max(6, Math.round((ratio - 0.75) * 6));
  const alt = `${work.kr} 사이트 화면`;
  const sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 560px";

  return (
    <article className="work-card">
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
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="font-bold tracking-[0.06em]">
            {work.en}
            <span className="ml-2 text-sm font-medium tracking-normal text-soft">{work.kr}</span>
          </p>
          <p className="mt-1 text-sm text-soft">{work.tagline}</p>
        </div>
        <span className="shrink-0 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
          {work.category}
        </span>
      </div>
    </article>
  );
}
