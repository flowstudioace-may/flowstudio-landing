import type { ReactNode } from "react";
import MoriLogo from "./MoriLogo";
import { ITEMS, VALID_DAYS, formatDays, formatWon } from "@/lib/pricing";

// 지어낸 디자이너의 예시예요. 작업 일수는 견적 챗봇이 쓰는 처음 값(lib/pricing.ts)을 그대로 읽어요
const RATE = 300_000;
const LINES = [
  { label: "로고 디자인", days: ITEMS.brand_logo.days! },
  { label: "명함", days: ITEMS.brand_card.days! },
];
const DAYS = LINES.reduce((n, l) => n + l.days, 0);
const TOTAL = DAYS * RATE;

const STEPS = [
  { name: "문의 받기", title: ["링크만", "보내세요"], body: "얼마냐는 질문, 이제 대신 받아요." },
  { name: "질문하기", title: ["묻는 일은", "맡기세요"], body: "필요한 것만 콕 집어 물어봐요." },
  { name: "계산하기", title: ["계산은", "내 단가로"], body: "일수 × 하루 단가. 딱 이만큼이에요." },
  { name: "견적 보내기", title: ["견적서가", "바로 도착"], body: "고객에게는 견적서, 나에게는 알림." },
];

const HIDE = "motion-safe:opacity-0"; // 움직임이 시작되기 전에 깜빡 보이지 않게

/** 스크롤하면 휴대폰 안에서 견적이 만들어지는 장면. 움직임과 배경색(--bg, --fg)은 ScrollMotion.tsx */
export default function Demo() {
  return (
    <section
      data-stage="demo"
      aria-label="견적이 나오는 과정"
      className="relative bg-(--bg) text-(--fg) [--bg:#07080b] [--fg:#ffffff] motion-safe:h-[520svh]"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-5 pt-20 pb-24 motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-safe:overflow-hidden lg:gap-8 lg:pt-24 lg:pb-10">
        <div className="relative flex min-h-0 w-full flex-1 flex-col items-center gap-6">
          {/* PC에서는 제목이 휴대폰 왼쪽, 설명이 오른쪽에 와요. 휴대폰에서는 위에 모여요 */}
          <div className="grid w-full gap-8 text-center motion-safe:lg:absolute motion-safe:lg:inset-0 lg:text-left">
            {STEPS.map((s, i) => (
              <div
                key={s.name}
                data-step
                className={`motion-safe:col-start-1 motion-safe:row-start-1 lg:grid lg:grid-cols-[1fr_21rem_1fr] lg:items-center ${i ? HIDE : ""}`}
              >
                <h2 className="text-[clamp(1.6rem,4vw,3.25rem)] leading-[1.2] font-bold tracking-[-0.04em] lg:justify-self-center">
                  {s.title[0]} <br className="max-lg:hidden" />
                  {s.title[1]}
                </h2>
                <p className="mx-auto mt-2 max-w-sm leading-relaxed opacity-75 lg:col-start-3 lg:mx-0 lg:mt-0 lg:max-w-[17rem] lg:justify-self-center lg:text-xl lg:leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>

          <div className="relative min-h-0 max-w-full motion-safe:flex-1 motion-reduce:w-72">
            <div aria-hidden data-glow className="absolute -inset-x-1/2 inset-y-[5%] bg-[radial-gradient(50%_50%_at_50%_50%,rgba(47,107,255,0.35),transparent)]" />
            <Phone>
              {/* 1. 문의: 고객의 메신저. 링크 미리보기의 글은 실제 견적 링크와 같아요 */}
              <Screen className="bg-[#eef1f6] text-[#14161c]" status="bg-white">
                <div className="flex items-center gap-[3cqw] border-b border-black/8 bg-white px-[5cqw] pt-[1cqw] pb-[3.5cqw]">
                  <Chevron />
                  <Mark />
                  <p className="text-[5cqw] font-bold">모리 스튜디오</p>
                </div>
                <div className="flex flex-1 flex-col gap-[3.5cqw] px-[5cqw] pt-[7cqw] text-[5.2cqw] leading-[1.45]">
                  <p className="ml-auto rounded-[5cqw] rounded-tr-[1.2cqw] bg-[#2f6bff] px-[5cqw] py-[3.4cqw] text-white">
                    안녕하세요!
                    <br />
                    로고 디자인 얼마예요?
                  </p>
                  <p data-pop className={`mt-[3cqw] w-fit rounded-[5cqw] rounded-tl-[1.2cqw] bg-white px-[5cqw] py-[3.4cqw] ${HIDE}`}>여기서 바로 받아 보세요 🙂</p>
                  <div data-pop className={`w-[78%] overflow-hidden rounded-[5cqw] bg-white shadow-[0_4cqw_8cqw_-4cqw_rgba(20,30,70,0.25)] ${HIDE}`}>
                    <div className="relative grid h-[34cqw] isolate place-items-center overflow-hidden bg-[#07080b] text-white">
                      <Glow />
                      <span className="relative *:text-[4.6cqw]!"><MoriLogo /></span>
                    </div>
                    <div className="px-[4cqw] py-[4.5cqw] text-center text-balance">
                      <p className="font-bold">모리 스튜디오 견적 받기</p>
                      <p className="mt-[1cqw] text-[4.3cqw] text-[#5b6472]">몇 가지 질문에 답하면 견적서를 바로 받을 수 있어요.</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-[3cqw] bg-white px-[5cqw] pt-[3.5cqw] pb-[10cqw]">
                  <span className="flex-1 rounded-full bg-[#eef1f6] px-[5cqw] py-[2.8cqw] text-[4.6cqw] text-[#5b6472]">메시지</span>
                  <span className="grid size-[11cqw] place-items-center rounded-full bg-[#2f6bff] text-white">
                    <svg viewBox="0 0 16 16" className="w-[5.5cqw]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M8 13V3M3.500 7.500 8 3l4.500 4.500" />
                    </svg>
                  </span>
                </div>
              </Screen>

              {/* 2. 질문: 실제 견적 챗봇(QuoteChat)의 모양과 질문 그대로 */}
              <Screen className="bg-[#07080b] text-white">
                <Glow />
                <StudioBar />
                <div className="px-[5cqw] pt-[4cqw] text-[4.3cqw] text-soft">
                  <p className="flex justify-between">
                    <span>견적 질문</span>
                    <span>60%</span>
                  </p>
                  <p className="mt-[2cqw] h-[1.1cqw] overflow-hidden rounded-full bg-tint">
                    <span className="block h-full w-3/5 rounded-full bg-accent" />
                  </p>
                </div>
                <div className="flex flex-1 flex-col gap-[3.2cqw] px-[5cqw] pt-[5cqw] text-[5cqw] leading-[1.45]">
                  <Bot>어떤 작업이 필요하세요?</Bot>
                  <p data-pop className={`ml-auto rounded-[4.6cqw] rounded-tr-[1.2cqw] bg-mine px-[4.6cqw] py-[3cqw] ${HIDE}`}>브랜딩 (로고·BI)</p>
                  <div data-pop className={HIDE}>
                    <Bot>로고만 필요하세요, 아니면 브랜드 세트가 필요하세요?</Bot>
                  </div>
                  <p data-pop className={`ml-auto rounded-[4.6cqw] rounded-tr-[1.2cqw] bg-mine px-[4.6cqw] py-[3cqw] ${HIDE}`}>로고만</p>
                  <div data-pop className={HIDE}>
                    <Bot strong>함께 필요한 게 있나요?</Bot>
                  </div>
                  <div data-pop className={`flex flex-wrap justify-end gap-[2.2cqw] font-medium ${HIDE}`}>
                    {["명함", "마스코트", "SNS 템플릿", "가이드북", "서식류"].map((c, i) => (
                      <span key={c} className={`rounded-full px-[5cqw] py-[2.5cqw] ${i ? "bg-raised" : "bg-white text-[#07080b]"}`}>
                        {c}
                      </span>
                    ))}
                  </div>
                  <p data-pop className={`ml-auto rounded-full bg-accent px-[6cqw] py-[3cqw] font-semibold ${HIDE}`}>다음</p>
                </div>
              </Screen>

              {/* 3. 계산: 실제 견적서(QuoteSheet)의 항목별 금액 카드 */}
              <Screen className="bg-[#07080b] text-white">
                <Glow />
                <StudioBar />
                <div className="paper flex flex-col gap-[3cqw] bg-transparent! px-[4cqw] pt-[4cqw] text-foreground">
                  <div className="rounded-[5cqw] bg-white p-[5cqw]">
                    <p className="text-[5.2cqw] font-bold">항목별 금액</p>
                    <p className={`${ROW} mt-[3cqw] border-line pb-[2cqw] text-[4cqw] text-soft`}>
                      <span>항목</span>
                      <span className="text-right">일수</span>
                      <span className="text-right">금액</span>
                    </p>
                    {LINES.map((l) => (
                      <p key={l.label} data-pop className={`${ROW} border-line/60 py-[5.6cqw] text-[5cqw] tabular-nums ${HIDE}`}>
                        <span className="font-medium">{l.label}</span>
                        <span className="text-right">{formatDays(l.days)}</span>
                        <span className="text-right">{formatWon(l.days * RATE)}</span>
                      </p>
                    ))}
                    <p className="mt-[3.5cqw] text-[4cqw] leading-[1.5] text-soft">하루 {formatWon(RATE)} 기준으로 계산했어요.</p>
                  </div>
                  <div data-pop className={`rounded-[5cqw] bg-white p-[5cqw] ${HIDE}`}>
                    <p className="text-[4.2cqw] text-soft">총액 (VAT 포함)</p>
                    <p data-total={TOTAL} className="mt-[1cqw] text-[9.5cqw] leading-tight font-bold tracking-[-0.04em] tabular-nums">
                      {formatWon(TOTAL)}
                    </p>
                    <p className="mt-[2cqw] text-[4.3cqw] font-semibold text-accent-dark">
                      {formatDays(DAYS)} × {formatWon(RATE)}
                    </p>
                  </div>
                </div>
              </Screen>

              {/* 4. 견적서: 고객이 받는 첫 화면과 아래쪽 이동 메뉴 */}
              <Screen last className="bg-[#07080b] text-white">
                <Glow />
                <StudioBar />
                <div className="paper flex flex-col gap-[3cqw] bg-transparent! px-[4cqw] pt-[4cqw] text-foreground">
                  <div className="rounded-[5cqw] bg-white p-[5cqw]">
                    <p className="text-[4.8cqw] font-semibold">모리 카페 님 견적서</p>
                    <p className="mt-[4cqw] text-[4cqw] text-soft">총액 (VAT 포함)</p>
                    <p className="text-[9.5cqw] leading-tight font-bold tracking-[-0.04em] tabular-nums">{formatWon(TOTAL)}</p>
                    <dl className="mt-[4cqw] grid grid-cols-[auto_1fr] gap-x-[5cqw] gap-y-[2cqw] border-t border-line pt-[4cqw] text-[4.5cqw]">
                      {[
                        ["작업", LINES.map((l) => l.label).join(", ")],
                        ["작업 기간", formatDays(DAYS)],
                        ["유효기간", `${VALID_DAYS}일`],
                      ].map(([k, v]) => (
                        <div key={k} className="contents">
                          <dt className="text-soft">{k}</dt>
                          <dd className="font-medium">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  {["포함 내용과 조건", "이 금액, 적당한가요?"].map((t) => (
                    <p key={t} data-pop className={`flex items-center justify-between rounded-[5cqw] bg-white px-[5cqw] py-[4.4cqw] text-[4.9cqw] font-bold ${HIDE}`}>
                      {t}
                      <Chevron down />
                    </p>
                  ))}
                </div>
                <p data-pop className={`absolute inset-x-[4cqw] bottom-[8.5cqw] flex rounded-full bg-white p-[1.2cqw] text-center text-[4.3cqw] font-semibold text-[#5b6472] ${HIDE}`}>
                  {["금액", "항목", "범위", "조건", "비교"].map((t, i) => (
                    <span key={t} className={`flex-1 rounded-full py-[2.6cqw] ${i ? "" : "bg-[#1d4ed8] text-white"}`}>
                      {t}
                    </span>
                  ))}
                </p>
              </Screen>
            </Phone>

            {/* 디자이너에게 오는 알림. 고객 휴대폰 밖에 떠 있어요 */}
            <div
              data-toast
              className={`z-20 flex items-center gap-3 rounded-full bg-white py-2.5 pr-6 pl-2.5 whitespace-nowrap text-[#14161c] shadow-[0_24px_50px_-12px_rgba(20,30,70,0.35)] motion-safe:absolute motion-safe:top-[15%] motion-safe:left-1/2 motion-safe:-ml-28 motion-reduce:mt-4 lg:motion-safe:left-[72%] lg:motion-safe:ml-0 ${HIDE}`}
            >
              <span aria-hidden className="grid size-9 place-items-center rounded-full bg-[#1d4ed8] text-white">
                <Check className="w-4" />
              </span>
              <span className="font-bold">새 견적이 왔어요</span>
            </div>
          </div>
        </div>

        <Pager />
      </div>
    </section>
  );
}

/** 진짜 휴대폰처럼 보이는 틀: 금속 테두리, 옆면 버튼, 카메라 구멍, 상태 표시줄 */
function Phone({ children }: { children: ReactNode }) {
  const button = "absolute w-[3px] rounded-full bg-[linear-gradient(90deg,#3a3d45,#8d929d)]";
  return (
    <div data-phone className="@container relative mx-auto aspect-[9/19] max-w-full motion-safe:h-full motion-safe:max-h-[43rem]">
      <span aria-hidden className={`${button} top-[17%] -left-[3px] h-[4%]`} />
      <span aria-hidden className={`${button} top-[24%] -left-[3px] h-[8%]`} />
      <span aria-hidden className={`${button} top-[34%] -left-[3px] h-[8%]`} />
      <span aria-hidden className={`${button} top-[27%] -right-[3px] h-[12%] rotate-180`} />
      {/* 둥글기와 두께를 모두 휴대폰 너비에 비례하게(cqw) 적어서, 작아져도 비율이 같아요. 안쪽 둥글기 = 바깥 둥글기 - 두께 */}
      <div className="relative h-full rounded-[16cqw] bg-[linear-gradient(135deg,#7d828e,#2b2e35_18%,#15171b_50%,#33363e_82%,#8a8f9b)] p-[0.9cqw] shadow-[0_50px_90px_-25px_rgba(8,12,30,0.6),0_18px_36px_-18px_rgba(8,12,30,0.5)]">
      <div className="h-full rounded-[15.1cqw] bg-black p-[2.3cqw]">
        <div aria-hidden className="@container relative h-full overflow-hidden rounded-[12.8cqw] bg-white">
          {children}
          <span className="absolute top-2.5 left-1/2 z-20 h-[7.5cqw] w-[27cqw] -translate-x-1/2 rounded-full bg-black" />
          <span className="absolute bottom-2 left-1/2 z-20 h-1 w-[34%] -translate-x-1/2 rounded-full bg-[#8b8f99]" />
        </div>
      </div>
      </div>
    </div>
  );
}

/** 휴대폰 화면 한 장. 스크롤하면 다음 장이 아래에서 올라와 덮어요. 동작 줄이기를 켜면 마지막 장만 보여요 */
function Screen({ children, className, status = "", last }: { children: ReactNode; className: string; status?: string; last?: boolean }) {
  return (
    <div data-screen className={`absolute inset-0 isolate flex flex-col overflow-hidden ${className} ${last ? "" : "motion-reduce:hidden"}`}>
      <div className={`relative z-10 flex h-[15cqw] shrink-0 items-center justify-between px-[8cqw] text-[5cqw] font-semibold ${status}`}>
        <span>9:41</span>
        <svg viewBox="0 0 38 12" className="h-[3.6cqw] w-auto" fill="currentColor">
          <path d="M0 8h3v4H0zM4.500 5.500h3V12h-3zM9 3h3v9H9zM13.500 0h3v12h-3z" />
          <rect x="20.500" y=".500" width="16" height="11" rx="3" fill="none" stroke="currentColor" opacity=".5" />
          <rect x="22" y="2" width="13" height="8" rx="1.700" />
        </svg>
      </div>
      {children}
    </div>
  );
}

const Check = ({ className }: { className: string }) => (
  <svg aria-hidden viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3 8.500 3.300 3.300L13 5" />
  </svg>
);

const ROW = "grid grid-cols-[1fr_12cqw_29cqw] border-b";

/** 스튜디오 이름 첫 글자. 실제 챗봇의 프로필과 같아요 */
const Mark = () => <span className="grid size-[10cqw] shrink-0 place-items-center rounded-full bg-[#2f6bff] text-[4.8cqw] font-bold text-white">모</span>;

const StudioBar = () => (
  <p className="border-b border-white/10 px-[5cqw] pt-[1.5cqw] pb-[4.5cqw] *:text-[5.4cqw]!">
    <MoriLogo />
  </p>
);

const Bot = ({ children, strong }: { children: ReactNode; strong?: boolean }) => (
  <div className="flex items-start gap-[2.6cqw]">
    <Mark />
    <p className={`rounded-[4.6cqw] rounded-tl-[1.2cqw] bg-tint px-[4.6cqw] py-[3cqw] ${strong ? "font-semibold" : ""}`}>{children}</p>
  </div>
);

/** 견적 화면 아래에서 번지는 파란 빛 */
const Glow = () => (
  <span className="absolute inset-x-0 bottom-0 -z-10 h-[55%] bg-[radial-gradient(70%_70%_at_15%_100%,rgba(47,84,255,0.75),transparent),radial-gradient(70%_60%_at_95%_100%,rgba(54,190,255,0.45),transparent)]" />
);

const Chevron = ({ down }: { down?: boolean }) => (
  <svg viewBox="0 0 24 24" className={`w-[6cqw] shrink-0 text-[#5b6472] ${down ? "-rotate-90" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15 5-7 7 7 7" />
  </svg>
);

/** 아래쪽 단계 막대. 누르면 그 단계로 가요. 칸 너비가 모두 같아서, 표시는 --step 칸만큼 옆으로 밀기만 해요 */
function Pager() {
  return (
    <div className="relative hidden w-full max-w-[15.5rem] shrink-0 rounded-full bg-[color-mix(in_srgb,var(--fg)_8%,transparent)] p-0.5 motion-safe:block lg:max-w-[27rem] lg:bg-[color-mix(in_srgb,var(--fg)_11%,transparent)] lg:p-1.5">
      <div data-pager className="relative grid grid-cols-4 [--step:0]">
        <span aria-hidden className="absolute inset-y-0 left-0 w-1/4 translate-x-[calc(var(--step)*100%)] rounded-full bg-[color-mix(in_srgb,var(--fg)_16%,transparent)] transition-transform lg:bg-(--fg) duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
        {STEPS.map((s, i) => (
          <button
            key={s.name}
            type="button"
            data-dot
            aria-current={i === 0 ? "step" : undefined}
            className="relative min-h-6 rounded-full text-[11px] font-medium before:absolute before:inset-x-0 before:-inset-y-2.5 lg:min-h-11 lg:text-sm lg:before:hidden whitespace-nowrap opacity-65 transition-[color,opacity] duration-300 outline-offset-2 outline-(--fg) hover:opacity-100 focus-visible:outline-2 lg:aria-[current=step]:text-(--bg) aria-[current=step]:opacity-100"
          >
            {s.name}
          </button>
        ))}
      </div>
    </div>
  );
}
