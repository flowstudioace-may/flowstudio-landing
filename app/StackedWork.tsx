import Image from "next/image";
import Link from "next/link";
import { cursorOf, slidesOf, type Project } from "@/lib/projects";

// 스크롤할수록 쌓이는 포트폴리오 패널
// - 패널 하나가 화면을 꽉 채워요 (휴대폰에서는 가로형 비율)
// - 스크롤하면 다음 패널이 올라와 앞 패널을 덮어요 (position: sticky)
// - 이미지는 장표 첫 장(01.webp, 장표 표지)을 써요
const yearOf = (period: string) => period.match(/\d{4}/g)?.at(-1) ?? "";

export default function StackedWork({ projects, priorityFirst = false }: { projects: Project[]; priorityFirst?: boolean }) {
  return (
    <div className="relative">
      {projects.map((p, i) => {
        const year = yearOf(p.period);
        return (
          <Link
            key={p.slug}
            href={`/portfolio/${p.slug}`}
            data-cursor-img={cursorOf(p)}
            className="group sticky top-14 flex flex-col overflow-hidden bg-background md:h-[calc(100svh-3.5rem)]"
          >
            {/* 얇은 정보줄: 번호·제목 | 분야 | 연도 */}
            <div className="grid grid-cols-[1fr_auto] items-center gap-4 border-t border-white/15 bg-background px-4 py-2.5 font-display text-[11px] text-white/70 sm:px-6 md:grid-cols-[2fr_2fr_1fr_auto]">
              <span className="truncate">
                <sup className="mr-1.5 text-[9px] text-white/45">{String(i + 1).padStart(2, "0")}</sup>
                <span className="text-[13px] font-semibold text-white">{p.title}</span>
              </span>
              <span className="hidden truncate tracking-[0.08em] md:block">{p.tags.join(" * ")}</span>
              <span className="hidden md:block">( {year} )</span>
              <span className="flex items-center gap-3">
                <span className="md:hidden">( {year} )</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#2f6bff] transition duration-300 group-hover:scale-[1.8]" />
              </span>
            </div>

            {/* 장표 표지 */}
            <div className="relative aspect-video w-full bg-[#0d0f14] md:aspect-auto md:flex-1">
              <Image
                src={slidesOf(p)[0]}
                alt={`${p.title} 장표 표지`}
                fill
                sizes="100vw"
                priority={priorityFirst && i === 0}
                className="object-cover transition duration-[1200ms] ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute right-4 bottom-4 translate-y-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#07080b] opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:right-6 sm:bottom-6">
                프로젝트 보기 →
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
