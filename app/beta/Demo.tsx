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
  { name: "계산하기", title: ["계산은", "내 단가로"], body: "일수 × 하루 단가. 딱 이만큼이에요." },
  { name: "견적 보내기", title: ["견적서가", "바로 도착"], body: "고객에게는 견적서, 나에게는 알림." },
];

/** 고객이 고르는 작업. on은 고른 것 */
const PICKS: { label: string; on?: boolean; art: ReactNode }[] = [
  { label: "로고", on: true, art: <><circle cx="17" cy="24" r="15" /><path d="M33 9a15 15 0 0 1 0 30Z" opacity=".55" /></> },
  { label: "명함", on: true, art: <><rect x="10" y="6" width="36" height="23" rx="4" opacity=".55" /><rect x="2" y="18" width="36" height="23" rx="4" /></> },
  { label: "홈페이지", art: <><path d="M7 6h34a5 5 0 0 1 5 5v5H2v-5a5 5 0 0 1 5-5Z" /><path d="M2 19h44v18a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5Z" opacity=".55" /></> },
  { label: "패키지", art: <><path d="M24 3 44 13 24 23 4 13Z" /><path d="M3 17l19 9.500V45L3 35.500ZM45 17l-19 9.500V45l19-9.500Z" opacity=".55" /></> },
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
              {/* 1. 문의: 말풍선 하나가 화면을 채워요 */}
              <Screen className="bg-[#2f6bff] text-white">
                <div className="relative flex-1">
                  <span className="absolute -top-[6cqw] -right-[24cqw] size-[78cqw] rounded-full bg-[#6b95ff]" />
                  <span className="absolute bottom-[6cqw] -left-[26cqw] size-[64cqw] rounded-full bg-[#1d4ed8]" />
                  <p className="absolute top-[34cqw] left-[7cqw] rounded-[11cqw] rounded-bl-[2cqw] bg-white px-[8cqw] py-[9cqw] text-[15cqw] leading-[1.1] font-extrabold tracking-[-0.05em] text-[#0b1330]">
                    로고
                    <br />
                    얼마예요?
                  </p>
                  <p data-pop className={`absolute right-[7cqw] bottom-[30cqw] flex items-center gap-[3cqw] rounded-full bg-[#0b1330] py-[4.5cqw] pr-[7cqw] pl-[5cqw] text-[6.5cqw] font-bold ${HIDE}`}>
                    <LinkIcon />내 견적 링크
                  </p>
                </div>
              </Screen>

              {/* 2. 질문: 그림을 고르는 카드 네 장 */}
              <Screen className="bg-white text-[#0b1330]">
                <p className="px-[7cqw] pt-[9cqw] text-[11cqw] leading-[1.15] font-extrabold tracking-[-0.05em]">
                  뭐가
                  <br />
                  필요하세요?
                </p>
                <div className="mt-[8cqw] grid flex-1 grid-cols-2 grid-rows-2 gap-[3.5cqw] px-[6cqw] pb-[14cqw]">
                  {PICKS.map((k) => (
                    <div
                      key={k.label}
                      data-pop
                      className={`relative flex flex-col justify-between rounded-[7cqw] p-[4.5cqw] ${k.on ? "bg-[#1d4ed8] text-white" : "bg-[#eef1f8]"} ${HIDE}`}
                    >
                      <svg viewBox="0 0 48 48" className={`w-[22cqw] ${k.on ? "" : "opacity-35"}`} fill="currentColor">
                        {k.art}
                      </svg>
                      <span className={`text-[6.5cqw] font-bold ${k.on ? "" : "opacity-60"}`}>{k.label}</span>
                      {k.on && (
                        <span className="absolute top-[4cqw] right-[4cqw] grid size-[8.5cqw] place-items-center rounded-full bg-white text-[#1d4ed8]">
                          <Check className="w-[4.5cqw]" />
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </Screen>

              {/* 3. 계산: 하루가 블록 한 칸이에요 */}
              <Screen className="bg-[#0b1330] text-white">
                <div className="flex flex-1 flex-col gap-[3cqw] px-[6cqw] pt-[7cqw]">
                  {LINES.map((l, n) => (
                    <div
                      key={l.label}
                      data-pop
                      style={{ flexGrow: l.days }}
                      className={`flex items-start justify-between rounded-[8cqw] p-[6cqw] ${n ? "bg-[#c3a9ff] text-[#0b1330]" : "bg-[#2f6bff]"} ${HIDE}`}
                    >
                      <span className="text-[6.5cqw] font-bold">{l.label}</span>
                      <span className="text-[15cqw] leading-none font-extrabold tracking-[-0.05em]">{formatDays(l.days)}</span>
                    </div>
                  ))}
                </div>
                <div className="px-[7cqw] pt-[7cqw] pb-[13cqw]">
                  <p data-pop className={`text-[6cqw] font-semibold text-white/70 ${HIDE}`}>× 하루 {RATE / 10_000}만 원</p>
                  <p data-total={TOTAL} className="mt-[1cqw] text-[16.5cqw] leading-tight font-extrabold tracking-[-0.06em] tabular-nums">
                    {formatWon(TOTAL)}
                  </p>
                </div>
              </Screen>

              {/* 4. 견적서: 위에는 그림, 아래에는 큰 숫자 */}
              <Screen last className="bg-white text-[#0b1330]" status="text-white">
                <div className="absolute inset-x-0 top-0 h-[56%] overflow-hidden bg-[#1d4ed8]">
                  <span className="absolute -top-[14cqw] -left-[16cqw] size-[62cqw] rounded-full bg-[#2f6bff]" />
                  <span className="absolute -right-[12cqw] -bottom-[24cqw] size-[70cqw] rounded-full bg-[#c3a9ff]" />
                  <span className="absolute bottom-[12cqw] left-[24cqw] size-[34cqw] rotate-12 rounded-[8cqw] bg-white/90" />
                </div>
                <div className="relative mt-auto rounded-t-[9cqw] bg-white px-[7cqw] pt-[8cqw] pb-[14cqw]">
                  <p className="text-[5cqw]"><MoriLogo /></p>
                  <p className="mt-[5cqw] text-[16.5cqw] leading-tight font-extrabold tracking-[-0.06em] tabular-nums">{formatWon(TOTAL)}</p>
                  <div className="mt-[6cqw] grid grid-cols-2 gap-[3cqw]">
                    {[
                      ["작업", formatDays(DAYS)],
                      ["유효", `${VALID_DAYS}일`],
                    ].map(([k, v]) => (
                      <p key={k} data-pop className={`rounded-[6cqw] bg-[#eef1f8] p-[5cqw] ${HIDE}`}>
                        <span className="block text-[5cqw] opacity-65">{k}</span>
                        <span className="text-[10cqw] leading-tight font-extrabold tracking-[-0.04em]">{v}</span>
                      </p>
                    ))}
                  </div>
                </div>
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

const LinkIcon = () => (
  <svg viewBox="0 0 24 24" className="w-[8cqw]" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round">
    <path d="M10 14a4.500 4.500 0 0 0 6.400 0l3-3A4.500 4.500 0 0 0 13 4.600l-1 1M14 10a4.500 4.500 0 0 0-6.400 0l-3 3a4.500 4.500 0 0 0 6.400 6.400l1-1" />
  </svg>
);

/** 아래쪽 단계 막대. 누르면 그 단계로 가요. 칸 너비가 모두 같아서, 표시는 --step 칸만큼 옆으로 밀기만 해요 */
function Pager() {
  return (
    <div className="relative hidden w-full max-w-[27rem] shrink-0 rounded-full bg-[color-mix(in_srgb,var(--fg)_11%,transparent)] p-1.5 motion-safe:block">
      <div data-pager className="relative grid grid-cols-4 [--step:0]">
        <span aria-hidden className="absolute inset-y-0 left-0 w-1/4 translate-x-[calc(var(--step)*100%)] rounded-full bg-(--fg) transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
        {STEPS.map((s, i) => (
          <button
            key={s.name}
            type="button"
            data-dot
            aria-current={i === 0 ? "step" : undefined}
            className="relative min-h-11 rounded-full text-sm font-medium whitespace-nowrap opacity-65 transition-[color,opacity] duration-300 outline-offset-2 outline-(--fg) hover:opacity-100 focus-visible:outline-2 aria-[current=step]:text-(--bg) aria-[current=step]:opacity-100"
          >
            {s.name}
          </button>
        ))}
      </div>
    </div>
  );
}
