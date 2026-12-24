import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PROJECTS, coverOf, cursorOf, slidesOf } from "@/lib/projects";

// 프로젝트 상세: 포트폴리오 패널을 누르면 오는 화면.
// 제목·개요·기간·역할을 먼저 보여주고, 표지(01)를 뺀 나머지 장표를 이어서 보여줘요.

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
      {/* 첫 화면: 목록에서 본 표지를 또 보여주지 않고, 제목과 개요만 보여줘요 */}
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 md:pt-12 md:pb-24">
        <Link href="/portfolio" className="inline-flex min-h-11 items-center text-sm text-soft transition hover:text-white">
          ← 포트폴리오
        </Link>
        <h1 className="mt-8 max-w-4xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl md:mt-12">{p.title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-soft">{p.summary}</p>
        <div className="mt-8 flex flex-wrap gap-2">
          {p.tags.map((t) => (
            <span key={t} className="rounded border border-white/30 px-2.5 py-1 font-display text-xs font-medium">
              {t}
            </span>
          ))}
        </div>
        <dl className="mt-12 grid grid-cols-[5rem_1fr] gap-x-6 gap-y-3 text-sm sm:text-base">
          <dt className="font-semibold">기간</dt>
          <dd className="text-soft">{p.period}</dd>
          <dt className="font-semibold">역할</dt>
          <dd className="text-soft">{p.role}</dd>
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
            priority={i === 0}
            className="h-auto w-full"
          />
        ))}
      </section>

      {/* 다음 프로젝트 */}
      <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
        <Link href={`/portfolio/${next.slug}`} data-cursor-img={cursorOf(next)} className="group grid items-center gap-8 border-t border-line pt-10 sm:grid-cols-[1fr_auto]">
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
