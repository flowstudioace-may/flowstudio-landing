import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { formatDays, formatWon } from "@/lib/pricing";
import { BETA_QUOTES } from "@/lib/studio";
import PrivacyLink from "../PrivacyLink";
import BrandDemo from "./BrandDemo";
import Demo, { LOGO } from "./Demo";
import ScrollMotion from "./ScrollMotion";

// 아직 공개 전이라 메뉴, 사이트맵, 검색에 넣지 않아요 (docs/decisions.md D38)
export const metadata: Metadata = {
  title: { absolute: "디자이너용 견적 챗봇 Beta" },
  description: "고객이 질문에 답하면 내 단가로 계산한 견적서가 바로 나와요. 지금은 무료 Beta예요.",
  robots: { index: false, follow: false },
};

const FAQ = [
  { q: "견적 금액은 어떻게 정해지나요?", a: "내가 정한 하루 단가에 작업별 일수를 곱해요. 단가와 일수는 대시보드에서 언제든 고칠 수 있고, 이미 보낸 견적은 바뀌지 않아요." },
  { q: "고객이 의뢰서를 이미 갖고 있으면요?", a: "의뢰서를 그대로 붙여넣으면 돼요. AI가 읽고 빠진 내용만 물어봐요." },
  { q: "고객에게 FLOW STUDIO가 보이나요?", a: "이름과 로고, 색은 내 것으로 나와요. 화면 맨 아래에만 FLOW STUDIO가 만든 견적 도구라고 적혀요." },
  { q: "고객이 결제도 할 수 있나요?", a: "챗봇은 예상 견적까지만 보여줘요. 계약과 결제는 고객과 직접 진행해 주세요." },
  { q: "견적은 몇 건까지 받을 수 있나요?", a: `Beta에서는 한 계정에 ${BETA_QUOTES}건까지예요. 직접 시험해 본 견적도 세요. 다 쓴 뒤에도 받은 견적은 계속 볼 수 있어요.` },
  { q: "돈을 내야 하나요?", a: "Beta 동안은 무료예요. 나중에 유료로 바뀔 수 있지만, 미리 알리고 동의 없이 결제하지 않아요." },
];

const CTA = "inline-flex min-h-12 items-center rounded-full bg-accent px-7 font-semibold text-white transition hover:bg-accent-hover";
const TITLE = "text-[clamp(1.6rem,3.2vw,2.75rem)] leading-[1.3] font-medium tracking-[-0.03em]";
const BUBBLE = "rounded-[1.5rem] px-5 py-4 text-[clamp(1.15rem,2.3vw,1.9rem)] leading-[1.45] tracking-[-0.03em] sm:rounded-[2rem] sm:px-9 sm:py-7";
const HIDE = "motion-safe:opacity-0";

/** [S14] 디자이너에게 보여주는 Beta 소개. 스크롤하면 챗봇이 견적을 만들어 보내는 과정이 이어져요 */
export default function BetaPage() {
  return (
    <main className="dark-page studio-page flex flex-1 flex-col">
      <header className="fixed inset-x-3 top-3 z-30 mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-white/10 bg-[linear-gradient(180deg,rgba(139,144,156,0.18),rgba(60,64,74,0.22))] py-1.5 pr-1.5 pl-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_12px_40px_-16px_rgba(0,0,0,0.6)] backdrop-blur-2xl backdrop-brightness-75 sm:pl-6">
        <Image src="/logo-white.png" alt="FLOW STUDIO" width={143} height={81} priority className="h-7 w-auto" />
        <div className="flex items-center gap-1 text-sm font-semibold">
          <Link href="/login" className="inline-flex min-h-11 items-center px-3 text-soft hover:text-foreground">
            로그인
          </Link>
          <Link href="/join" className="inline-flex min-h-11 items-center rounded-xl bg-white px-4 text-black transition hover:bg-white/85">
            무료로 시작하기
          </Link>
        </div>
      </header>

      <ScrollMotion>
        <section data-stage="open" className="relative motion-safe:h-[420svh]">
          <div className="relative motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-safe:overflow-hidden">
            <div data-talk className="mx-auto flex max-w-4xl flex-col justify-center gap-8 px-4 pt-24 pb-10 motion-safe:absolute motion-safe:inset-0 sm:gap-12 sm:px-6">
              <p className={`${BUBBLE} ml-auto w-fit rounded-br-lg border border-white/20 bg-[#191b21] text-right sm:rounded-br-lg`}>
                “로고 하나만 급하게요.
                <br />
                5만 원에 될까요?
                <br />
                수정은 될 때까지요.”
              </p>
              <div className="grid items-start">
                <p data-hook className="text-lg leading-relaxed text-soft motion-safe:col-start-1 motion-safe:row-start-1 sm:text-xl sm:leading-relaxed">
                  이런 문의에 지친 디자이너를 위한 <b className="font-semibold whitespace-nowrap text-foreground">견적 챗봇</b>이에요.
                  <span className="mt-3 block text-sm motion-reduce:hidden">아래로 내리면 챗봇이 대신 답해요</span>
                </p>
                <div className="motion-safe:col-start-1 motion-safe:row-start-1 motion-reduce:mt-10">
                  <p data-reply-name className={`flex items-center gap-3 text-soft sm:text-lg ${HIDE}`}>
                    <span className="size-2.5 rounded-full bg-[#6b95ff] shadow-[0_0_14px_3px_rgba(107,149,255,0.7)]" />내 견적 챗봇
                  </p>
                  <div className="mt-4 grid items-start">
                    <p data-typing aria-hidden className={`col-start-1 row-start-1 flex w-fit gap-2 rounded-[1.75rem] rounded-bl-lg bg-white/15 px-6 py-6 motion-reduce:hidden ${HIDE}`}>
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="size-2.5 rounded-full bg-white/70" />
                      ))}
                    </p>
                    <p
                      data-reply
                      className={`${BUBBLE} col-start-1 row-start-1 w-fit rounded-bl-lg bg-[linear-gradient(123deg,#fefdfe,#cfd3dc)] text-[#171717] sm:rounded-bl-lg ${HIDE}`}
                    >
                      견적서를 보냈어요.
                      <br />
                      로고 디자인 {formatDays(LOGO.days)}, {formatWon(LOGO.total)}이에요.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div data-title className="flex flex-col items-center justify-center px-4 py-24 text-center motion-safe:pointer-events-none motion-safe:absolute motion-safe:inset-0 motion-safe:[&_a]:pointer-events-auto">
              <p className={`rounded-full border border-white/30 px-4 py-1.5 text-sm sm:text-base ${HIDE}`}>내 값을 찾고 싶은 디자이너에게</p>
              <h1 className={`mt-8 text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.2] font-medium tracking-[-0.04em] ${HIDE}`}>
                최저가 말고
                <br />
                <span className="text-grad">내 값으로</span>
              </h1>
              <p className={`mt-5 max-w-xl leading-relaxed text-soft sm:text-lg sm:leading-relaxed ${HIDE}`}>고객이 질문에 답하면 내 단가로 계산한 견적서가 바로 나와요.</p>
              <p className={`mt-8 ${HIDE}`}>
                <Link href="/join" className={CTA}>
                  무료로 시작하기
                </Link>
              </p>
              <p className={`mt-4 text-soft ${HIDE}`}>Beta 동안은 무료예요.</p>
            </div>
          </div>
        </section>

        <Demo />

        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <section className="py-36 text-center sm:py-56">
            <h2 className={TITLE}>
              <span data-rise className="block">
                디자인보다 어려운 건
              </span>
              <span data-rise className="text-grad mx-auto block w-fit">
                값을 말하는 일
              </span>
            </h2>
            <p data-rise className="mx-auto mt-6 max-w-xl leading-relaxed text-soft sm:text-lg sm:leading-relaxed">
              최저가 순으로 줄 서지 않아도 돼요. 단가와 조건은 내가 정하고, 말하기 어려운 금액은 챗봇이 먼저 꺼내요.
            </p>
          </section>

          <section className="pb-36 sm:pb-52">
            <h2 data-rise className={TITLE}>
              고객은 내 스튜디오와
              <br />
              이야기해요
            </h2>
            <p className="mt-4 text-soft">이름과 로고, 색을 바꿔 보세요. 여기에 넣은 내용은 저장하지 않아요.</p>
            <div className="mt-12">
              <BrandDemo />
            </div>
          </section>

          <section className="grid gap-10 pb-36 sm:pb-52 lg:grid-cols-[1fr_1.5fr]">
            <h2 data-rise className={TITLE}>
              궁금한 점
            </h2>
            <div className="border-b border-white/20">
              {FAQ.map((f, i) => (
                <details key={f.q} open={i === 0} className="group border-t border-white/20">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 font-medium [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden className="relative size-3.5 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-white after:absolute after:inset-y-0 after:left-1/2 after:w-px after:bg-white group-open:after:hidden" />
                  </summary>
                  <p className="max-w-2xl pb-7 leading-relaxed text-soft">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="pb-36 text-center sm:pb-52">
            <h2 data-rise className={TITLE}>
              금액 이야기는
              <br />
              챗봇에게 맡기세요
            </h2>
            <p className="mt-5 text-soft">내 단가를 넣으면 견적 페이지가 바로 생겨요.</p>
            <Link href="/join" className={`${CTA} mt-10`}>
              무료로 시작하기
            </Link>
            <p className="mt-4 text-soft">Beta 동안은 무료예요.</p>
          </section>
        </div>
      </ScrollMotion>

      <footer className="mt-auto border-t border-line">
        <div className="mx-auto flex max-w-6xl items-center gap-5 px-4 py-6 text-xs text-soft sm:px-6">
          <span>© FLOW STUDIO</span>
          <PrivacyLink className="py-2 font-semibold underline-offset-4 hover:text-foreground hover:underline" />
        </div>
      </footer>
    </main>
  );
}
