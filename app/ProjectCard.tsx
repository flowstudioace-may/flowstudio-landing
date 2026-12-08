import Image from "next/image";
import Link from "next/link";
import { coverOf, type Project } from "@/lib/projects";

// 포트폴리오 정사각형 표지 타일 — 누르면 장표 상세 화면(/portfolio/[slug])으로 가요
export default function ProjectCard({ project, priority = false }: { project: Project; priority?: boolean }) {
  return (
    <Link
      href={`/portfolio/${project.slug}`}
      className="group relative block aspect-square overflow-hidden bg-[#14161c]"
    >
      {/* coverZoom만큼 제품 화면을 키워 오른쪽에 두고, 제목은 왼쪽 아래에 */}
      <div
        className="absolute inset-0 origin-[20%_45%]"
        style={{ transform: `scale(${project.coverZoom ?? 1})` }}
      >
        <Image
          src={coverOf(project)}
          alt={`${project.title} 표지`}
          fill
          sizes="(max-width: 640px) 150vw, (max-width: 1280px) 75vw, 960px"
          priority={priority}
          className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
      {/* 표지 글자가 잘 보이도록 왼쪽 아래를 어둡게 */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent transition duration-500 group-hover:from-black/90" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/10 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
        <div className="flex flex-wrap gap-1.5">
          {project.tags.map((t) => (
            <span
              key={t}
              className="rounded bg-white/15 px-2 py-0.5 font-display text-[10px] font-semibold tracking-[0.12em] backdrop-blur"
            >
              {t}
            </span>
          ))}
        </div>
        <h3 className="mt-3 text-xl font-bold leading-snug tracking-tight sm:text-2xl">{project.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-white/70">{project.summary}</p>
        <p className="mt-4 flex items-center gap-2 font-display text-xs font-semibold tracking-[0.2em] text-white/80 transition group-hover:gap-3 group-hover:text-white">
          VIEW PROJECT <span aria-hidden>→</span>
        </p>
      </div>
    </Link>
  );
}
