import type { Metadata } from "next";
import Link from "next/link";
import { PROJECTS } from "@/lib/projects";
import StackedWork from "../StackedWork";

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
            웹사이트, 앱, 키오스크, 디자인 시스템까지. 스크롤하며 둘러보고, 누르면 프로젝트 장표를 볼 수 있어요.
          </p>
        </div>
      </section>

      <StackedWork projects={PROJECTS} priorityFirst />

      {/* 마지막: 견적 안내 */}
      <section className="px-4 pt-3 pb-28 sm:px-6 md:pb-40">
        <Link
          href="/quote"
          className="aurora group mx-auto flex max-w-6xl flex-col justify-between gap-12 rounded-3xl p-8 sm:p-12 md:min-h-[22rem] md:flex-row md:items-end"
        >
          <div>
            <p className="font-display text-xs font-semibold tracking-[0.3em] text-white/70">NEXT PROJECT</p>
            <h2 className="mt-6 text-2xl font-semibold leading-snug tracking-tight sm:text-4xl">
              다음 프로젝트는
              <br />
              우리 브랜드로
            </h2>
            <p className="mt-3 text-white/75">몇 가지 질문에 답하면 견적서가 바로 나와요.</p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#07080b] transition group-hover:gap-3">
            견적 받기 →
          </span>
        </Link>
      </section>
    </main>
  );
}
