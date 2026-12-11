import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/lib/projects";
import HeroWave from "./HeroWave";
import LiveClock from "./LiveClock";
import ProjectCard from "./ProjectCard";

const PROFILE = [
  "실무 6년 차 웹 디자이너·퍼블리셔",
  "1인 웹스튜디오 Flow Studio 운영",
  "서양화 전공",
  "소상공인 AI 활용 강의·스터디 진행",
];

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

// 버튼 모양
const btnSolid =
  "rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#07080b] transition hover:bg-white/85";

export default function Home() {
  return (
    <main className="dark-page flex-1">
      {/* 첫 화면: 작은 정보줄 + 글자 물결 + 화면을 꽉 채우는 로고 */}
      <section className="relative isolate flex min-h-[calc(100svh-3.5rem)] flex-col overflow-hidden">
        <HeroWave className="absolute inset-0 -z-10" />

        <div className="grid grid-cols-2 gap-4 px-4 pt-5 font-display text-[11px] leading-[1.45] text-white/75 sm:px-6 md:grid-cols-4">
          <p>
            Independent web studio
            <br />
            <span className="text-white/45">디자인부터 퍼블리싱까지</span>
          </p>
          <p className="hidden md:block">
            Seoul, Korea
            <br />
            <span className="text-white/45">(remote, anywhere)</span>
          </p>
          <p className="hidden items-center gap-2 md:flex md:self-start">
            <span className="relative flex h-1.5 w-1.5">
              <span className="fab-ping absolute inset-0 rounded-full bg-[#6b95ff]" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-[#6b95ff]" />
            </span>
            <LiveClock /> KST
          </p>
          <Link href="/quote" className="justify-self-end transition hover:text-white">
            견적 받기 ↗
          </Link>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-5 px-4 py-16 text-center">
          <p className="max-w-xs text-sm leading-relaxed text-white/70">
            사업을 깊이 들여다보고,
            <br />
            손님이 자연스럽게 흘러가는 웹사이트를 만들어요.
          </p>
          <span className="font-display text-[10px] tracking-[0.35em] text-white/40">(SCROLL)</span>
        </div>

        <h1 className="select-none whitespace-nowrap px-3 font-display text-[15.4vw] font-bold leading-[0.8] tracking-[-0.06em] sm:px-5">
          Flow Studio<sup className="ml-[0.04em] align-top text-[0.28em] font-medium tracking-normal">®</sup>
        </h1>

        <div className="mx-4 mt-4 grid grid-cols-[1fr_auto] gap-4 border-t border-white/15 py-3 font-display text-[11px] text-white/70 sm:mx-6 md:grid-cols-3">
          <span>
            We dive into your business to make it{" "}
            <em className="font-accent text-[13px] text-[#6b95ff] italic">flow</em>
          </span>
          <span className="hidden text-center md:block">Web Design · Publishing · Branding</span>
          <span className="text-right">(6 yrs of practice)</span>
        </div>
      </section>

      {/* 흐르는 슬로건 띠 */}
      <div aria-hidden className="overflow-hidden border-y border-line py-5">
        <div className="marquee">
          {[0, 1].map((k) => (
            <p key={k} className="flex shrink-0 items-center font-display text-2xl font-semibold tracking-tight text-white/25 sm:text-3xl">
              {Array.from({ length: 4 }).map((_, i) => (
                <span key={i} className="flex items-center">
                  <span className="px-8">We dive into your business to make it</span>
                  <span className="font-accent text-[#6b95ff] italic">flow</span>
                  <span className="pl-8 text-[#2f6bff]">✦</span>
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>

      {/* 원칙 */}
      <section className="mx-auto max-w-4xl px-4 py-28 text-center sm:px-6 md:py-40">
        <SectionLabel no="01" name="Principle" />
        <h2 className="mt-8 text-[clamp(1.9rem,4.6vw,3.5rem)] font-semibold leading-[1.3] tracking-tight">
          복잡한 것들을 단순하게,
          <br />
          <span className="text-grad">단순한 것들을 감각적으로.</span>
        </h2>
        <p className="mx-auto mt-8 max-w-lg leading-relaxed text-soft">
          브랜드 이야기와 손님을 먼저 듣고, 꼭 필요한 것만 남겨요. 남은 것은 그 브랜드다운 감각으로 다듬어요.
        </p>
      </section>

      {/* 내 소개 */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-28 sm:px-6 md:grid-cols-2 md:gap-16 md:pb-40">
        <div>
          <h2 className="text-3xl font-semibold leading-snug tracking-tight sm:text-4xl">
            안녕하세요,
            <br />
            Flow Studio 대표 소현이에요
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-soft">
            디자인한 사람이 직접 만들어요.
            <br />
            그래서 시안과 결과물이 달라지지 않아요.
          </p>
        </div>
        <div className="aurora rounded-3xl p-7 sm:p-9">
          <div className="flex items-center gap-4">
            <Image
              src="/instructor.jpg"
              alt="Flow Studio 대표 소현"
              width={520}
              height={640}
              sizes="64px"
              className="h-16 w-16 rounded-full object-cover object-top"
            />
            <div>
              <p className="font-semibold">소현</p>
              <p className="text-sm text-white/70">Flow Studio 대표</p>
            </div>
          </div>
          <ul className="mt-8 grid gap-2.5 text-[15px] text-white/90">
            {PROFILE.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* 프로젝트 */}
      <section className="mx-auto max-w-6xl px-4 pb-28 sm:px-6 md:pb-40">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionLabel no="02" name="Selected work" />
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">프로젝트</h2>
          </div>
          <Link href="/portfolio" className="text-sm text-soft transition hover:text-white">
            전체 보기 →
          </Link>
        </div>
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {PROJECTS.filter((p) => p.featured)
            .slice(0, 4)
            .map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
        </div>
        <div className="mt-12 flex justify-center">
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
