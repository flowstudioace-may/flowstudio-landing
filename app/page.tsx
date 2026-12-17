import type React from "react";
import Link from "next/link";
import { PROJECTS } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";
import HeroScrollHint from "./HeroScrollHint";
import HeroWave from "./HeroWave";
import LiveClock from "./LiveClock";
import PrincipleScroll from "./PrincipleScroll";
import StackedWork from "./StackedWork";

const STEPS = [
  {
    title: "견적 받기",
    body: "몇 가지 질문에 답하면 작업 일수 기준으로 계산한 견적서가 바로 나와요. 무엇이 필요한지 정리가 안 되어 있어도 괜찮아요.",
  },
  {
    title: "컨셉 잡기",
    body: "브랜드 이야기와 손님을 먼저 듣고, 템플릿이 아니라 그 브랜드에 맞는 컨셉을 잡아요.",
  },
  {
    title: "디자인부터 제작까지",
    body: "디자인한 사람이 직접 퍼블리싱까지 해요. 처음 그린 시안 그대로 화면에 옮겨져요.",
  },
];

// 잡지처럼 번호를 붙인 섹션 이름표
function SectionLabel({ no, name }: { no: string; name: string }) {
  return (
    <p className="inline-flex items-center gap-3 font-display text-[11px] tracking-[0.2em] text-white/55 uppercase">
      <span className="text-[#6b95ff]">({no})</span>
      <span className="h-px w-8 bg-white/25" />
      {name}
    </p>
  );
}

// 큰 로고 글자 (한 글자씩 나타나는 애니메이션용)
const WORDMARK = [..."Flow Studio"];

// 버튼 모양
const btnSolid =
  "rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#07080b] transition hover:bg-white/85";

// 검색엔진에 "어떤 곳인지" 알려주는 정보 (화면에는 안 보여요)
const BUSINESS = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "FLOW STUDIO",
  alternateName: "플로우 스튜디오",
  url: SITE_URL,
  image: `${SITE_URL}/opengraph-image.png`,
  description: "실무 6년 차 웹 디자이너가 운영하는 1인 웹스튜디오. 홈페이지, 브랜딩, 상세페이지, 인쇄물을 디자인해요.",
  areaServed: "KR",
};

export default function Home() {
  return (
    <main className="dark-page flex-1">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BUSINESS) }} />
      {/* 첫 화면: 작은 정보줄 + 숫자 파동 + 화면을 꽉 채우는 로고 */}
      <section className="relative isolate flex min-h-[calc(100svh-3.5rem)] flex-col overflow-hidden">
        <HeroWave className="absolute inset-0 -z-10" />
        <HeroScrollHint />

        <div className="flex items-start justify-between gap-4 px-4 pt-5 font-display text-[11px] leading-[1.45] text-white/60 sm:px-6">
          <p>Independent web studio</p>
          <p className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6b95ff]" />
            Seoul <LiveClock />
          </p>
        </div>

        <div className="flex-1" />

        <h1 aria-label="Flow Studio" className="select-none whitespace-nowrap pr-3 pl-[calc(1rem-0.08em)] font-display text-[15.4vw] font-bold leading-[0.8] tracking-[-0.06em] sm:pr-5 sm:pl-[calc(1.5rem-0.08em)]">
          {/* 첫 화면이 열릴 때 한 글자씩 차례로 올라와요 */}
          <span aria-hidden>
            {WORDMARK.map((ch, i) => (
              <span key={i} className="char-in" style={{ "--i": i } as React.CSSProperties}>
                {ch === " " ? "\u00a0" : ch}
              </span>
            ))}
            <sup
              className="char-in ml-[0.04em] align-top text-[0.28em] font-medium tracking-normal"
              style={{ "--i": WORDMARK.length + 1 } as React.CSSProperties}
            >
              ®
            </sup>
          </span>
        </h1>

        <div className="mx-4 mt-4 grid grid-cols-[1fr_auto] gap-4 border-t border-white/15 py-3 font-display text-[11px] text-white/70 sm:mx-6 md:grid-cols-3">
          <span>
            We dive into your business to make it{" "}
            <em className="text-grad px-0.5 font-script text-[17px] not-italic">flow</em>
          </span>
          <span className="hidden text-center md:block">Web Design · Publishing · Branding</span>
          <span className="text-right">(6 yrs of practice)</span>
        </div>
      </section>

      {/* 원칙: 스크롤하면 문장이 바뀌어요 */}
      <PrincipleScroll />

      {/* 프로젝트: 스크롤할수록 화면 가득 쌓이는 패널 */}
      <section className="pb-28 md:pb-40">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4 pb-10 sm:px-6">
          <div>
            <SectionLabel no="02" name="Selected work" />
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">프로젝트</h2>
          </div>
          <Link href="/portfolio" className="text-sm text-soft transition hover:text-white">
            전체 보기 →
          </Link>
        </div>
        <StackedWork projects={PROJECTS.filter((p) => p.featured).slice(0, 4)} />
        <div className="mt-12 flex justify-center px-4">
          <Link
            href="/portfolio"
            className="group inline-flex items-center gap-3 rounded-full border border-white/20 px-8 py-4 text-sm font-semibold transition hover:border-white/50 hover:bg-white/5"
          >
            포트폴리오 더보기
            <span className="font-display text-xs text-soft">+{PROJECTS.length - 4}</span>
            <span aria-hidden className="transition group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </section>

      {/* 진행 순서 */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-28 sm:px-6 md:grid-cols-[1fr_1.4fr] md:gap-16 md:pb-40">
        <div>
          <h2 className="text-3xl font-semibold leading-snug tracking-tight sm:text-4xl">
            이렇게
            <br />
            진행해요
          </h2>
          <p className="mt-5 text-sm text-soft">
            궁금한 점은{" "}
            <Link href="/quote" className="text-white underline-offset-4 hover:underline">
              견적 문의
            </Link>
            에 남겨 주세요.
          </p>
        </div>
        <ol className="border-t border-line">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[3rem_1fr] gap-2 border-b border-line py-7">
              <span className="text-sm text-soft">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <p className="font-semibold">{s.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-soft">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 마지막 안내 */}
      <section className="relative isolate overflow-hidden">
        <div className="hero-glow -z-10 opacity-70" />
        <div className="mx-auto max-w-3xl px-4 py-28 text-center sm:px-6 md:py-40">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">만들고 싶은 게 있으신가요?</h2>
          <p className="mt-6 leading-relaxed text-soft">
            정리가 안 되어 있어도 괜찮아요.
            <br />
            질문에 답하다 보면 범위가 정리되고, 견적서까지 바로 나와요.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/quote" className={btnSolid}>
              견적 받기
            </Link>
          </div>
          <p className="mt-4 text-xs text-soft">약 3–5분 걸려요</p>
        </div>
      </section>
    </main>
  );
}
