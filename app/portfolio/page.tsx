import type { Metadata } from "next";
import Link from "next/link";
import { WORKS } from "@/lib/portfolio";
import WorkCard from "../WorkCard";

export const metadata: Metadata = {
  title: "포트폴리오",
  description: "FLOW STUDIO가 디자인하고 직접 만든 웹사이트 작업이에요.",
};

export default function PortfolioPage() {
  return (
    <main className="dark-page flex-1">
      <section className="relative isolate overflow-hidden">
        <div className="hero-glow -z-10 opacity-60" />
        <div className="mx-auto max-w-3xl px-4 pb-20 pt-24 text-center sm:px-6 md:pb-28 md:pt-32">
          <p className="mx-auto w-fit rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs text-soft">
            Portfolio · {WORKS.length}
          </p>
          <h1 className="mt-8 text-4xl font-semibold leading-[1.2] tracking-tight sm:text-5xl">
            템플릿 없이,
            <br />
            <span className="text-grad">컨셉에 맞춰 만든 사이트</span>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-soft">
            브랜드마다 컨셉을 먼저 잡고 디자인했어요. 카드에 마우스를 올리면 사이트 전체 화면을 볼 수 있어요.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-x-8 gap-y-14 px-4 pb-28 sm:grid-cols-2 sm:px-6 md:pb-40">
        {WORKS.map((w, i) => (
          <WorkCard key={w.en} work={w} priority={i < 2} />
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-28 sm:px-6 md:pb-40">
        <div className="aurora flex flex-col items-start gap-6 rounded-3xl px-8 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-12">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">이런 사이트, 우리 브랜드로 만들어 볼까요?</h2>
            <p className="mt-3 text-white/75">몇 가지 질문에 답하면 견적서가 바로 나와요.</p>
          </div>
          <Link
            href="/quote"
            className="shrink-0 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#07080b] transition hover:bg-white/85"
          >
            견적 받기
          </Link>
        </div>
      </section>
    </main>
  );
}
