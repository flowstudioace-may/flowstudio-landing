import type { ReactNode } from "react";

/** FAIRQUOTE 글자 모양. Montserrat ExtraBold에서 뽑은 선이라, 글꼴이 늦게 와도 바로 그려져요 */
const LETTERS = [
  "M7 70V0H61.9V15.3H26.8V30.7H57.7V46H26.8V70Z",
  "M58.3 70 89.2 0H108.7L139.7 70H119.1L113.6 56.4H84L78.5 70ZM107.8 41.8 98.8 19.4 89.8 41.8Z",
  "M140.8 70V0H160.6V70Z",
  "M170.2 70V0H201.5Q216.8 0 225.1 6.9Q233.3 13.9 233.3 25.9Q233.3 33.8 229.5 39.6Q226 45 219.6 48L234.7 70H213.5L200.8 51.4H190V70ZM190 36.1H201Q207.2 36.1 210.2 33.4Q213.3 30.7 213.3 25.9Q213.3 21 210.2 18.3Q207.2 15.6 201 15.6H190Z",
  "M297.9 86.9Q293.4 86.9 289.5 86Q285.6 85 281.9 82.9Q278.1 80.8 274 77.2Q271 74.5 267.4 70.8Q263.3 70.1 259.5 68.7Q252.4 66 247.2 61Q241.9 56.1 239 49.5Q236.1 42.9 236.1 35Q236.1 27.1 239 20.5Q241.9 13.9 247.2 8.9Q252.4 4 259.5 1.3Q266.6 -1.4 275 -1.4Q283.5 -1.4 290.6 1.3Q297.6 4 302.8 8.9Q308 13.8 311 20.4Q313.9 27.1 313.9 35Q313.9 42.9 311 49.5Q308 56.2 302.8 61.1Q297.6 66 290.5 68.7Q290.3 68.8 290.1 68.8Q290.2 68.9 290.2 68.9Q292.2 71 294.2 71.9Q296.1 72.8 298.3 72.8Q304.1 72.8 308.9 67.9L317.5 78.1Q310.2 86.9 297.9 86.9ZM275 55Q279 55 282.5 53.6Q285.9 52.2 288.5 49.5Q291 46.9 292.5 43.2Q293.9 39.5 293.9 35Q293.9 30.4 292.5 26.7Q291 23.1 288.5 20.4Q285.9 17.8 282.5 16.4Q279 15 275 15Q271 15 267.6 16.4Q264.1 17.8 261.6 20.4Q259 23.1 257.6 26.7Q256.1 30.4 256.1 35Q256.1 39.5 257.6 43.2Q259 46.9 261.6 49.5Q264.1 52.2 267.6 53.6Q271 55 275 55Z",
  "M352.1 71.4Q336.6 71.4 327.9 62.9Q319.2 54.4 319.2 38.8V0H339V38.2Q339 47.2 342.6 51.1Q346.1 55 352.3 55Q358.5 55 362 51.1Q365.5 47.2 365.5 38.2V0H385V38.8Q385 54.4 376.3 62.9Q367.6 71.4 352.1 71.4Z",
  "M429.2 71.4Q420.8 71.4 413.7 68.7Q406.6 66 401.4 61.1Q396.1 56.1 393.2 49.5Q390.3 42.9 390.3 35Q390.3 27.1 393.2 20.5Q396.1 13.9 401.4 8.9Q406.6 4 413.7 1.3Q420.8 -1.4 429.2 -1.4Q437.7 -1.4 444.7 1.3Q451.8 4 457 8.9Q462.2 13.9 465.2 20.5Q468.1 27.1 468.1 35Q468.1 42.9 465.2 49.5Q462.2 56.2 457 61.1Q451.8 66 444.7 68.7Q437.7 71.4 429.2 71.4ZM429.2 55Q433.2 55 436.6 53.6Q440.1 52.2 442.6 49.6Q445.2 46.9 446.6 43.2Q448.1 39.5 448.1 35Q448.1 30.4 446.6 26.8Q445.2 23.1 442.6 20.4Q440.1 17.8 436.7 16.4Q433.2 15 429.2 15Q425.2 15 421.8 16.4Q418.3 17.8 415.7 20.4Q413.2 23.1 411.7 26.8Q410.3 30.4 410.3 35Q410.3 39.5 411.7 43.2Q413.2 46.9 415.7 49.6Q418.3 52.2 421.8 53.6Q425.2 55 429.2 55Z",
  "M488.9 70V15.7H467.4V0H530.1V15.7H508.7V70Z",
  "M533 70V0H587.9V15.3H552.6V27.1H583.7V41.9H552.6V54.7H589.2V70Z",
];

const HIDE = "motion-safe:opacity-0"; // 스크롤 움직임이 시작되기 전에 깜빡 보이지 않게

function Logo({ className }: { className: string }) {
  return (
    <p data-logo role="img" aria-label="FAIRQUOTE beta" className={`items-start gap-[0.07em] leading-none ${className}`}>
      <svg viewBox="-3 -5 599 95" className="draw-logo h-[0.95em] w-auto shrink-0">
        {LETTERS.map((d, i) => (
          <path key={d} d={d} pathLength={1} style={{ animationDelay: `${i * 0.11}s, ${1.3 + i * 0.05}s` }} />
        ))}
      </svg>
      {/* 윗첨자처럼 작게, 글자 윗선에 맞춰요 */}
      <span className="beta-badge draw-beta -mt-[0.18em] text-[0.55em]!">beta</span>
    </p>
  );
}

/**
 * 첫 화면. 열리면 로고가 선으로 그려지고(globals.css의 .draw-logo), 스크롤하면 로고가 작아지며 메뉴 안으로 들어가고 카피가 떠올라요 (ScrollMotion.tsx).
 * 기기에서 "동작 줄이기"를 켜면 로고와 카피가 처음부터 다 보여요.
 */
export default function Opening({ cta, note }: { cta: ReactNode; note?: ReactNode }) {
  return (
    <>
      {/* 메뉴 위까지 올라가야 해서 구역 밖에 두고 화면에 붙여요. 높이는 휴대폰 주소창이 접혀도 그대로인 svh로 재요 */}
      <div data-logo-fly className="no-print pointer-events-none fixed inset-x-0 top-14 z-40 grid h-[calc(100svh-3.5rem)] place-items-center motion-reduce:hidden">
        <Logo className="flex text-[clamp(2rem,12vw,8.5rem)]" />
      </div>
      {/* 메뉴에서 FLOW STUDIO × FAIRQUOTE로 보이게 하는 곱하기 표시. 로고가 도착할 때 나타나요 */}
      <span aria-hidden data-logo-x className="no-print pointer-events-none fixed top-0 left-0 z-40 flex h-14 w-3 items-center justify-center text-white/60 opacity-0 motion-reduce:hidden">
        <svg viewBox="0 0 10 10" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
          <path d="M1 1l8 8M9 1L1 9" />
        </svg>
      </span>
      <section data-stage="open" className="relative motion-safe:h-[200svh]">
        <div className="relative isolate grid min-h-[36rem] place-items-center overflow-hidden px-5 text-center motion-safe:sticky motion-safe:top-14 motion-safe:h-[calc(100svh-3.5rem)] motion-safe:min-h-0 motion-reduce:py-24">
          <div aria-hidden data-open-bg className={`absolute inset-0 -z-10 ${HIDE}`}>
            <div className="absolute inset-0 bg-[radial-gradient(rgba(107,149,255,0.35)_1px,transparent_1.5px)] [mask-image:radial-gradient(60%_60%_at_50%_50%,transparent_25%,#000)] bg-size-[28px_28px]" />
            <div className="hero-glow" />
          </div>

          <div className="grid justify-items-center gap-6 sm:gap-8">
            <div className="grid justify-items-center gap-3">
              <Logo className="hidden text-[clamp(1.75rem,3vw,2.5rem)] motion-reduce:flex" />
              <p data-open-copy className={`font-medium text-soft ${HIDE}`}>공정하고 합리적인 견적 파트너</p>
            </div>
            {/* 휴대폰에서도 한 줄이 되게 글자 크기를 화면 너비에 맞춰요 */}
            <h1 data-open-copy className={`text-[clamp(1rem,5.8vw,4.25rem)] leading-[1.25] tracking-[-0.045em] whitespace-nowrap ${HIDE}`}>
              <span className="font-light text-white/85">끝없는 견적 내려치기에</span> <span className="font-extrabold text-[#6b95ff]">지치셨나요?</span>
            </h1>
            <p data-open-copy className={`max-w-xl leading-relaxed text-balance text-soft sm:text-xl sm:leading-relaxed ${HIDE}`}>
              내 작업 공수와 단가를 이해하는 AI가 고객과의 사전 상담을 대신해요. 껄끄러운 돈 이야기는 맡겨 두세요.
            </p>
            {/* 키보드로 먼저 닿으면 아직 스크롤하지 않았어도 보여요 */}
            <div data-open-copy data-cta className={`has-focus-visible:opacity-100! ${HIDE}`}>
              {cta}
              {note && <div className="mt-4">{note}</div>}
            </div>
          </div>

          {/* 스크롤하기 전에도 무엇인지 알고 바로 시작할 수 있게 해요. 스크롤하면 SCROLL과 함께 사라져요 */}
          <div data-open-hint className="absolute inset-x-0 bottom-20 grid justify-items-center gap-2 px-5 motion-reduce:hidden">
            <p className="text-balance text-white/85 sm:text-lg">디자이너 대신 고객에게 묻고 견적서를 만들어 줘요.</p>
            <a href="/join" className="inline-flex min-h-11 items-center rounded-full border border-white/40 px-6 font-semibold text-white hover:bg-white/10">
              무료로 써보기
            </a>
          </div>
          <p aria-hidden data-open-hint className="absolute inset-x-0 bottom-8 font-display text-[11px] font-semibold tracking-[0.3em] text-white/70 motion-reduce:hidden">
            <span className="draw-beta">SCROLL ↓</span>
          </p>
        </div>
      </section>
    </>
  );
}
