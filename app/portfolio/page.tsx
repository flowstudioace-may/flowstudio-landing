import type { Metadata } from "next";
import Link from "next/link";
import { PROJECTS } from "@/lib/projects";
import ProjectCard from "../ProjectCard";

export const metadata: Metadata = {
  title: "포트폴리오",
  description: "FLOW STUDIO의 웹·앱·키오스크·디자인 시스템 프로젝트예요.",
};

export default function PortfolioPage() {
  return (
    <main className="dark-page flex-1">
      <section className="relative isolate overflow-hidden">
        <div className="hero-glow -z-10 opacity-60" />
        <div className="mx-auto max-w-3xl px-4 pb-20 pt-24 text-center sm:px-6 md:pb-28 md:pt-32">
          <p className="mx-auto w-fit rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-display text-[11px] font-semibold tracking-[0.25em] text-soft">
            PROJECTS · {PROJECTS.length}
          </p>
          <h1 className="mt-8 text-4xl font-semibold leading-[1.2] tracking-tight sm:text-5xl">
            복잡한 문제를
            <br />
            <span className="text-grad">단순하고 감각적으로</span>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-soft">
            웹사이트, 앱, 키오스크, 디자인 시스템까지. 표지를 누르면 프로젝트 장표를 볼 수 있어요.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-1 px-4 pb-28 sm:grid-cols-2 sm:px-6 md:pb-40">
        {PROJECTS.map((p, i) => (
          <ProjectCard key={p.slug} project={p} priority={i < 2} />
        ))}
        {/* 마지막 칸: 견적 안내 타일 */}
        <Link
          href="/quote"
          className="aurora group flex aspect-square flex-col justify-between p-8 sm:p-10"
        >
          <p className="font-display text-xs font-semibold tracking-[0.3em] text-white/70">NEXT PROJECT</p>
          <div>
            <h2 className="text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">
              다음 프로젝트는
              <br />
              우리 브랜드로
            </h2>
            <p className="mt-3 text-white/75">몇 가지 질문에 답하면 견적서가 바로 나와요.</p>
            <span className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#07080b] transition group-hover:gap-3">
              견적 받기 →
            </span>
          </div>
        </Link>
      </section>

    </main>
  );
}
