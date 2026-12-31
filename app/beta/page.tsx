import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { BETA_QUOTES } from "@/lib/studio";
import { TESTER, TESTER_GIFTS, TESTER_TASKS } from "@/lib/tester";
import BrandDemo from "./BrandDemo";
import { CONTRACT_NOTICE } from "@/lib/contract";
import ContractDemo from "./ContractDemo";
import Demo from "./Demo";
import FloatingCta from "./FloatingCta";
import Opening from "./Opening";
import ScrollMotion from "./ScrollMotion";
import Wordmark, { withWordmark } from "./Wordmark";

// 메뉴에는 넣고, Beta 동안 사이트맵과 검색에는 넣지 않아요 (docs/decisions.md D41, D42)
export const metadata: Metadata = {
  title: { absolute: "FAIRQUOTE Beta · 공정하고 합리적인 견적 파트너" },
  description: "내 작업 공수와 단가를 이해하는 AI가 고객과의 사전 상담을 대신하고, 견적서까지 보여줘요. 지금은 무료 Beta예요.",
  robots: { index: false, follow: false },
};

const RIBBON = "Fair price for good work  •  Your rate, your rules  •  From quote to contract  •  FAIRQUOTE beta now open  •  ";

const WORRIES = [
  ["“로고 하나만 급하게요.", "5만 원에 될까요?”"],
  ["“다른 데는 더 싸던데,", "조금만 깎아 주세요.”"],
  ["얼마라고 말해야 할지 몰라서", "답장을 하루 미뤘어요."],
];

const SOLUTIONS = [
  { title: "상담을 대신해요", body: "작업 종류와 수량, 일정을 고객에게 물어봐요. 의뢰서를 붙여넣으면 AI가 읽고 빠진 내용만 물어요." },
  { title: "맞는 의뢰인지 살펴요", body: "의뢰 글과 고른 작업이 서로 맞는지 AI가 살펴보고, 확인할 부분을 내 마이페이지에 알려줘요." },
  { title: "근거 있는 금액을 말해요", body: "내 하루 단가에 작업 일수를 곱해요. 견적서에는 시장 평균 인건비(KOSA)와 비교한 내용이 나와요. 단가가 평균 이상이면 비교 대신 내 경력을 보여줘요." },
];

const COMPARE: [string, string, string][] = [
  ["첫 문의", "하던 일을 멈추고 답장해요", "링크만 보내면 AI가 받아요"],
  ["금액", "눈치를 보며 불러요", "내 단가와 일수로 계산해요"],
  ["깎아 달라고 할 때", "같은 일을 싸게 해요", "고객이 작업 범위를 줄여 금액을 맞춰요"],
  ["계약", "양식을 찾아 다시 적어요", "견적에서 바로 계약서를 써요"],
];

const FAQ = [
  { q: "견적 금액은 어떻게 정해지나요?", a: "내가 정한 하루 단가에 작업별 일수를 곱해요. 단가와 일수는 마이페이지에서 언제든 고칠 수 있고, 이미 보낸 견적은 바뀌지 않아요. AI가 금액을 마음대로 정하지 않아요." },
  { q: "고객이 의뢰서를 이미 갖고 있으면요?", a: "의뢰서를 그대로 붙여넣으면 돼요. AI가 읽고 빠진 내용만 물어봐요." },
  { q: "고객에게 FAIRQUOTE가 보이나요?", a: "이름과 로고, 색은 내 것으로 나와요. 화면 맨 아래에만 FLOW STUDIO가 만든 견적 도구라고 적혀요." },
  { q: "고객이 결제도 할 수 있나요?", a: "예상 견적까지만 보여줘요. 결제는 고객과 직접 진행해 주세요." },
  { q: "계약서는 그대로 써도 되나요?", a: `${CONTRACT_NOTICE} 문장은 조항마다 직접 고치거나 더하고 뺄 수 있어요.` },
  { q: "견적은 몇 건까지 받을 수 있나요?", a: `Beta에서는 한 계정에 ${BETA_QUOTES}건까지예요. 직접 시험해 본 견적도 세요. 다 쓴 뒤에도 받은 견적은 계속 볼 수 있어요. 베타테스터로 뽑힌 분은 개수 제한이 없어요.` },
  { q: "돈을 내야 하나요?", a: "Beta 동안은 무료예요. 나중에 유료로 바뀔 수 있지만, 미리 알리고 동의 없이 결제하지 않아요. 베타테스터로 뽑힌 분은 유료로 바뀐 뒤에도 평생 무료예요." },
];

const BAND = "px-5 py-[clamp(5.5rem,10vw,10rem)] sm:px-[5vw]";
const LIGHT = "paper bg-background";

const Arrow = ({ className = "" }) => (
  <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`size-[1.15em] ${className}`}>
    <path d="M3.5 10h13M11.5 5l5 5-5 5" />
  </svg>
);

/** 이 페이지의 큰 버튼은 가입이에요. 베타테스터 신청은 모집 구역에만 있어요 */
const Cta = ({ vivid = false }) => (
  <Link href="/join" className={`shiny-cta ${vivid ? "is-vivid" : ""}`}>
    무료로 써보기
    <Arrow className={vivid ? "" : "text-[#6b95ff]"} />
  </Link>
);

/** 섹션 제목. 클래스 상세페이지와 같은 모양이에요 */
function Head({ tag, title, lead, dark }: { tag: string; title: ReactNode; lead?: string; dark?: boolean }) {
  return (
    <div className="mb-12 grid justify-items-center gap-4 text-center sm:mb-16">
      <p className={`text-[15px] leading-none font-bold tracking-[0.06em] uppercase ${dark ? "text-[#6b95ff]" : "text-[#1d4ed8]"}`}>{tag}</p>
      <h2 data-rise className="text-[clamp(1.75rem,3.6vw,3.125rem)] leading-[1.3] font-bold tracking-[-0.03em] text-balance">
        {title}
      </h2>
      {lead && <p className="max-w-2xl leading-relaxed text-balance text-soft sm:text-lg sm:leading-relaxed">{lead}</p>}
    </div>
  );
}

/** [S14] FAIRQUOTE(디자이너용 견적 도구) 소개. 클래스 상세페이지(public/class/designer)의 순서와 모양을 따라요 */
export default function BetaPage() {
  return (
    <main className="dark-page flex flex-1 flex-col">
      <ScrollMotion>
        <Opening
          cta={<Cta />}
          note={
            TESTER.open && (
              <a href="#tester" className="inline-flex min-h-11 items-center gap-2 font-semibold text-white/85 underline underline-offset-4 hover:text-white">
                베타테스터 {TESTER.people}명 모집 중
              </a>
            )
          }
        />

        {/* 어두운 화면과 밝은 화면 사이를 지나가는 파도 띠 */}
        <div aria-hidden className="-my-px overflow-hidden bg-[linear-gradient(#07080b_50%,#fff_50%)]">
          <svg viewBox="0 0 1440 200" className="ml-[50%] block h-auto w-[max(100%,1000px)] -translate-x-1/2">
            <path id="fq-wave" d="M-260 100Q-80 40 100 100T460 100T820 100T1180 100T1540 100T1900 100" fill="none" stroke="#2f6bff" strokeWidth="78" />
            <text dominantBaseline="central" fill="#fff" fontSize="34" className="font-accent font-semibold whitespace-pre italic">
              <textPath href="#fq-wave" startOffset="0" data-ribbon>
                {RIBBON.repeat(4)}
              </textPath>
            </text>
          </svg>
        </div>

        <section className={`paper bg-[linear-gradient(#fff,#e7ebfd)] ${BAND}`}>
          <Head tag="problem" title="디자인보다 돈 이야기가 더 어렵죠?" lead="잘 만들 자신은 있는데, 값을 말할 때마다 작아져요." />
          <div className="mx-auto grid max-w-4xl gap-7">
            {WORRIES.map(([a, b], i) => (
              <p
                key={a}
                data-rise
                className={`relative w-fit max-w-xl rounded-2xl bg-white px-7 py-6 text-center text-[clamp(1.05rem,1.4vw,1.3rem)] leading-relaxed font-semibold shadow-[8px_8px_0_rgba(37,37,37,0.06),0_18px_40px_rgba(47,107,255,0.08)] after:absolute after:-bottom-2.5 after:size-5 after:rotate-45 after:rounded-[3px] after:bg-white sm:px-11 ${
                  i % 2 ? "justify-self-end after:right-12" : "justify-self-start after:left-12"
                }`}
              >
                {a}
                <br />
                {b}
              </p>
            ))}
          </div>
        </section>

        <section className={BAND}>
          <Head
            dark
            tag="solution"
            title={
              <>
                말하기 어려운 금액은
                <br />
                <span className="text-[#6b95ff]"><Wordmark /></span>가 먼저 꺼내요
              </>
            }
            lead="프로젝트가 나와 맞는지 살피고, 근거가 있는 견적을 제안해요."
          />
          <ol className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
            {SOLUTIONS.map((s, i) => (
              <li key={s.title} className="rounded-3xl border border-white/12 bg-white/[0.04] p-7 sm:p-8">
                <p aria-hidden className="font-display text-4xl font-extrabold text-[#6b95ff]">
                  {i + 1}
                </p>
                <h3 className="mt-8 text-xl font-bold sm:text-2xl">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-soft">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <Demo />

        <section className={`${LIGHT} ${BAND}`}>
          <Head tag="contract" title="견적이 정해지면 계약서까지" lead="견적 내용이 계약서로 옮겨져요. 조항을 켜고 끄고, 문장도 직접 고칠 수 있어요." />
          <ContractDemo />
          <p className="mx-auto mt-8 max-w-2xl text-center leading-relaxed text-soft">
            <b className="text-foreground">Beta라서 무료로 제공해요.</b> {CONTRACT_NOTICE}
          </p>
          <p className="mt-2 text-center">
            <Link href="/contract" className="inline-flex min-h-11 items-center font-semibold text-accent-dark underline underline-offset-4">
              계약서 양식 전체 보기
            </Link>
          </p>
        </section>

        <section className={BAND}>
          <Head dark tag="my brand" title="고객은 내 스튜디오와 이야기해요" lead="이름과 로고, 색을 바꿔 보세요. 여기에 넣은 내용은 저장하지 않아요." />
          <div className="mx-auto max-w-6xl">
            <BrandDemo />
          </div>
        </section>

        <section className={`${LIGHT} ${BAND}`}>
          <Head tag="compare" title="혼자 할 때와 이렇게 달라요" />
          <table className="mx-auto w-full max-w-4xl table-fixed overflow-hidden rounded-3xl bg-white text-left text-[15px] leading-snug sm:text-lg">
            <thead>
              <tr>
                <th className="w-[24%] p-4 sm:p-6">
                  <span className="sr-only">상황</span>
                </th>
                <th className="p-4 font-semibold text-soft sm:p-6">혼자 할 때</th>
                <th className="bg-[#1d4ed8] p-4 font-bold text-white sm:p-6"><Wordmark /></th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([k, alone, fair]) => (
                <tr key={k} className="border-t border-line align-top">
                  <th scope="row" className="p-4 font-semibold sm:p-6">
                    {k}
                  </th>
                  <td className="p-4 text-soft sm:p-6">{alone}</td>
                  <td className="bg-[#e7ebfd] p-4 font-semibold sm:p-6">{fair}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* data-cta: 이 구역에서는 따라다니는 가입 버튼이 숨어서 신청 버튼과 헷갈리지 않아요 */}
        {TESTER.open && (
          <section id="tester" data-cta className={`scroll-mt-14 ${BAND}`}>
            <Head dark tag="beta tester" title={`베타테스터 ${TESTER.people}명을 찾아요`} lead="실제 일에 써보고 불편한 점을 알려 주세요. 같이 고쳐 가요." />
            <div className="mx-auto max-w-6xl">
              {/* 뒤에 은은한 빛이 있어야 유리처럼 비쳐 보여요 */}
              <ul className="relative isolate grid gap-4 before:absolute before:-inset-x-4 before:inset-y-0 before:-z-10 before:bg-[radial-gradient(45%_70%_at_22%_40%,rgba(107,149,255,0.4),transparent),radial-gradient(40%_70%_at_78%_65%,rgba(150,120,255,0.32),transparent)] before:blur-2xl md:grid-cols-3">
                {TESTER_GIFTS.map((g) => (
                  <li key={g.title} className="rounded-3xl border border-white/25 bg-[linear-gradient(145deg,rgba(255,255,255,0.13),rgba(255,255,255,0.04)_55%,rgba(255,255,255,0.08))] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8">
                    <h3 className="text-xl font-bold sm:text-2xl">{g.title}</h3>
                    <p className="mt-3 leading-relaxed text-white">{g.body}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-4 rounded-3xl border border-white/12 bg-white/[0.04] p-7 sm:p-10">
                <h3 className="text-xl font-bold sm:text-2xl">함께해 주실 일</h3>
                <dl className="mt-6 divide-y divide-white/12 border-t border-white/12">
                  {TESTER_TASKS.map(([k, v]) => (
                    <div key={k} className="gap-6 py-4 leading-relaxed sm:grid sm:grid-cols-[7rem_1fr] sm:text-lg">
                      <dt className="font-semibold text-[#6b95ff]">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="mt-10 text-center">
                <a href={TESTER.applyUrl} target="_blank" rel="noreferrer" className="shiny-cta is-vivid">
                  베타테스터 신청하기
                  <Arrow />
                </a>
                <p className="mt-5 text-soft">신청서는 새 창에서 열려요. 3분쯤 걸려요.</p>
              </div>
            </div>
          </section>
        )}

        <section className={`paper bg-white ${BAND}`}>
          <Head tag="faq" title="궁금한 점" />
          <div className="mx-auto max-w-3xl border-b border-line">
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0} className="group border-t border-line">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  <span>{withWordmark(f.q)}</span>
                  <span aria-hidden className="relative size-3.5 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-0.5 before:-translate-y-1/2 before:bg-current after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:bg-current group-open:after:hidden" />
                </summary>
                <p className="max-w-2xl pb-7 leading-relaxed text-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={`relative isolate overflow-hidden text-center ${BAND}`}>
          <div aria-hidden className="hero-glow -z-10" />
          <h2 data-rise className="text-[clamp(1.75rem,3.6vw,3.125rem)] leading-[1.3] font-bold tracking-[-0.03em]">
            이제 내 값을
            <br />
            <span className="text-[#6b95ff]">당당하게</span> 말하세요
          </h2>
          <p className="mt-5 mb-10 text-soft sm:text-lg">하루 단가를 넣으면 내 견적 페이지가 바로 생겨요. Beta 동안은 무료예요.</p>
          <div data-cta><Cta vivid /></div>
          <p className="mt-6 text-soft">
            이미 쓰고 있다면{" "}
            <Link href="/login" className="inline-block py-2.5 underline underline-offset-4 hover:text-foreground">
              로그인
            </Link>
          </p>
        </section>
      </ScrollMotion>
      <FloatingCta>
        <Cta vivid />
      </FloatingCta>
    </main>
  );
}
