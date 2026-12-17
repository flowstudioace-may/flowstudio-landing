import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PROJECTS, coverOf, slidesOf } from "@/lib/projects";

// 프로젝트 상세: 포트폴리오 패널을 누르면 오는 화면.
// 장표 표지(01)를 화면 가득 먼저 보여주고, 제목·기간·역할 다음에 나머지 장표를 이어서 보여줘요.

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/portfolio/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary,
    openGraph: { type: "article", siteName: "FLOW STUDIO", locale: "ko_KR", url: "./", images: [coverOf(p)] },
  };
}

// 주소(slug)를 읽는 부분은 Suspense 안에 둬야 화면 이동이 바로바로 돼요 (Next.js 16 규칙)
export default function ProjectPage({ params }: PageProps<"/portfolio/[slug]">) {
  return (
    <main className="dark-page flex-1">
      <Suspense fallback={<div className="min-h-screen" />}>
        <ProjectDetail params={params} />
      </Suspense>
    </main>
  );
}

async function ProjectDetail({ params }: { params: PageProps<"/portfolio/[slug]">["params"] }) {
  const { slug } = await params;
  const index = PROJECTS.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const p = PROJECTS[index];
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const slides = slidesOf(p);

  return (
    <>
      {/* 장표 표지: 포트폴리오 패널에서 누르면 같은 표지로 이어져요 */}
      <section className="relative">
        <Image
          src={slides[0]}
          alt={`${p.title} 장표 표지`}
          width={1920}
          height={1080}
          sizes="100vw"
          priority
          className="h-auto w-full"
        />
        <Link
          href="/portfolio"
          className="absolute top-4 left-4 rounded-full bg-black/55 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-black/75 sm:top-6 sm:left-6"
        >
          ← 포트폴리오
        </Link>
      </section>

      {/* 제목 영역 */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <div className="flex flex-wrap gap-1.5">
          {p.tags.map((t) => (
            <span
              key={t}
              className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-display text-[11px] font-semibold tracking-[0.12em] text-soft"
            >
              {t}
            </span>
          ))}
        </div>
        <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{p.title}</h1>
        <p className="mt-5 max-w-2xl text-soft">{p.summary}</p>
        <dl className="mt-10 grid gap-6 border-t border-line pt-6 text-sm sm:grid-cols-3">
          <div>
            <dt className="font-display text-[11px] font-semibold tracking-[0.2em] text-soft">PERIOD</dt>
            <dd className="mt-2">{p.period}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-display text-[11px] font-semibold tracking-[0.2em] text-soft">ROLE</dt>
            <dd className="mt-2">{p.role}</dd>
          </div>
        </dl>
      </section>

      {/* 나머지 장표 */}
      <section className="mx-auto grid max-w-6xl gap-2 px-4 sm:px-6" aria-label="프로젝트 장표">
        {slides.slice(1).map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={`${p.title} 장표 ${i + 2}`}
            width={1920}
            height={1080}
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="h-auto w-full"
          />
        ))}
      </section>

      {/* 다음 프로젝트 */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
        <Link href={`/portfolio/${next.slug}`} className="group grid items-center gap-8 border-t border-line pt-10 sm:grid-cols-[1fr_auto]">
          <div>
            <p className="font-display text-xs font-semibold tracking-[0.3em] text-[#6b95ff]">NEXT PROJECT</p>
            <p className="mt-3 text-2xl font-semibold tracking-tight transition group-hover:text-[#6b95ff] sm:text-3xl">
              {next.title} →
            </p>
          </div>
          <div className="relative aspect-square w-32 overflow-hidden sm:w-40">
            <Image src={coverOf(next)} alt="" fill sizes="160px" className="object-cover transition duration-500 group-hover:scale-105" />
          </div>
        </Link>
      </section>
    </>
  );
}
