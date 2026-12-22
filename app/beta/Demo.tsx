import MoriLogo from "./MoriLogo";
import { brandStyle } from "@/lib/brand";
import { ITEMS, VALID_DAYS, formatDays, formatWon } from "@/lib/pricing";

// 지어낸 디자이너의 예시예요. 작업 일수는 견적 챗봇이 쓰는 처음 값(lib/pricing.ts)을 그대로 읽어요
const RATE = 300_000;
const LINES = [
  { label: "로고 디자인", days: ITEMS.brand_logo.days! },
  { label: "명함", days: ITEMS.brand_card.days! },
];
const DAYS = LINES.reduce((n, l) => n + l.days, 0);
export const LOGO = { days: LINES[0].days, total: LINES[0].days * RATE };
const TOTAL = DAYS * RATE;

const STEPS = [
  { name: "문의", title: ["링크만", "보내세요"], body: "가격을 묻는 고객에게 내 견적 주소를 보내요. 그다음은 챗봇이 받아요." },
  { name: "질문", title: ["묻는 일은", "챗봇이 해요"], body: "작업 종류와 수량, 일정까지 견적에 필요한 것만 하나씩 물어봐요." },
  { name: "계산", title: ["계산은", "내 단가로"], body: "하루 단가도, 작업 일수도 내가 정해요. 챗봇은 그대로 곱하기만 해요." },
  { name: "발송", title: ["견적서가", "바로 도착해요"], body: "고객 화면에 견적서가 뜨고, 답변과 연락처는 내 대시보드에 남아요." },
];

/** step: 몇 번째 단계에서 나오는지, me: 고객이 쓴 말인지 */
const TALK: { step: number; me?: boolean; text: string }[] = [
  { step: 0, text: "안녕하세요, 모리 스튜디오입니다. 어떤 작업이 필요하세요?" },
  { step: 0, me: true, text: "브랜딩이요" },
  { step: 1, text: "로고만 필요하세요, 아니면 브랜드 세트가 필요하세요?" },
  { step: 1, me: true, text: "로고만요" },
  { step: 1, text: "함께 필요한 게 있나요?" },
  { step: 1, me: true, text: "명함도 부탁해요" },
];

const HIDE = "motion-safe:opacity-0"; // 움직임이 시작되기 전에 깜빡 보이지 않게

/** 스크롤하면 휴대폰 안에서 견적이 만들어지는 장면. 움직임은 ScrollMotion.tsx */
export default function Demo() {
  return (
    <section data-stage="demo" aria-label="견적이 나오는 과정" className="relative motion-safe:h-[620svh]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 pt-24 pb-5 motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-safe:overflow-hidden sm:px-6 lg:grid lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-10">
        <div className="lg:space-y-14">
          <div className="grid gap-8">
            {STEPS.map((s, i) => (
              <div key={s.name} data-step className={`motion-safe:col-start-1 motion-safe:row-start-1 ${i ? HIDE : ""}`}>
                <h2 className="text-[clamp(1.75rem,5.4vw,4.25rem)] leading-[1.25] font-medium tracking-[-0.03em]">
                  {s.title[0]} <br className="max-lg:hidden" />
                  {s.title[1]}
                </h2>
                <p className="mt-2 max-w-md leading-relaxed text-soft lg:mt-6 lg:text-xl lg:leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
          <Pager className="hidden motion-safe:lg:flex" />
        </div>

        <div className="relative mx-auto grid min-h-0 w-full max-w-[21rem] flex-1 place-items-center lg:h-full lg:max-w-[23rem]">
          <div aria-hidden className="absolute inset-x-[-30%] inset-y-[8%] bg-[radial-gradient(50%_50%_at_50%_50%,rgba(47,107,255,0.28),transparent)]" />

          <div data-phone className="relative w-full rounded-[2.75rem] border border-white/25 bg-[#101218] p-2 motion-safe:h-full motion-safe:max-h-[42rem]">
            <div style={brandStyle("#14b8a6")} className="flex h-full flex-col overflow-hidden rounded-[2.25rem] bg-[#07080b]">
              <p className="shrink-0 border-b border-white/10 px-5 py-4"><MoriLogo /></p>
              <div data-chat-view className="relative min-h-0 flex-1 overflow-hidden">
                <div data-chat className="space-y-3 p-4 motion-safe:absolute motion-safe:inset-x-0 motion-safe:top-0">
                  {TALK.map((m) => (
                    <p
                      key={m.text}
                      data-msg={m.step}
                      className={`w-fit max-w-[82%] rounded-[1.25rem] px-4 py-3 leading-relaxed ${HIDE} ${m.me ? "ml-auto rounded-br-md bg-mine" : "rounded-bl-md bg-tint"}`}
                    >
                      {m.text}
                    </p>
                  ))}
                  <div data-msg={2} className={`rounded-[1.25rem] rounded-bl-md bg-tint p-4 ${HIDE}`}>
                    <p className="font-semibold">견적을 계산했어요</p>
                    <dl className="mt-3 space-y-2 text-sm">
                      {LINES.map((l) => (
                        <Row key={l.label} name={l.label} value={formatDays(l.days)} />
                      ))}
                      <Row name="하루 단가" value={formatWon(RATE)} />
                    </dl>
                    <p data-total={TOTAL} className="mt-4 border-t border-white/15 pt-3 text-right text-3xl font-semibold tracking-tight tabular-nums">
                      {formatWon(TOTAL)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div data-sheet className={`paper z-10 w-[92%] rounded-3xl bg-white p-6 motion-safe:absolute motion-reduce:mt-6 motion-safe:[@media(max-height:720px)]:self-end motion-safe:[@media(max-height:720px)]:p-5 ${HIDE}`}>
            <p><MoriLogo /></p>
            <p className="mt-5 text-sm text-soft">예상 견적</p>
            <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">{formatWon(TOTAL)}</p>
            <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
              {LINES.map((l) => (
                <Row key={l.label} name={l.label} value={formatWon(l.days * RATE)} />
              ))}
              {/* 키가 작은 휴대폰에서는 알림과 겹치지 않게 두 줄을 숨겨요 */}
              <div className="space-y-2.5 motion-safe:[@media(max-height:720px)]:hidden">
                <Row name="작업 기간" value={formatDays(DAYS)} />
                <Row name="유효기간" value={`${VALID_DAYS}일`} />
              </div>
            </dl>
          </div>

          <div
            data-toast
            className={`z-20 flex w-full items-center justify-between gap-3 rounded-2xl border border-white/25 bg-[#191d27] px-4 py-3 motion-safe:absolute motion-safe:top-[7%] motion-safe:[@media(max-height:720px)]:top-0 motion-reduce:mt-4 ${HIDE}`}
          >
            <span>
              <span className="block text-xs text-soft">내 대시보드</span>
              <span className="font-semibold">새 견적이 왔어요</span>
            </span>
            <span className="font-semibold tabular-nums">{formatWon(TOTAL)}</span>
          </div>
        </div>

        <Pager className="hidden justify-center motion-safe:max-lg:flex" />
      </div>
    </section>
  );
}

const Row = ({ name, value }: { name: string; value: string }) => (
  <div className="flex justify-between gap-4">
    <dt className="text-soft">{name}</dt>
    <dd className="tabular-nums">{value}</dd>
  </div>
);

/** 1–4단계 표시. 지금 단계만 이름이 보여요 */
function Pager({ className }: { className: string }) {
  return (
    <ol aria-hidden className={`items-center gap-4 text-sm ${className}`}>
      {STEPS.map((s, i) => (
        <li key={s.name} data-dot data-on={i === 0} className="group flex items-center gap-2.5">
          <span className="grid h-8 w-10 place-items-center rounded-full border border-white/40 text-white/80 transition-colors group-data-[on=true]:border-white group-data-[on=true]:bg-white group-data-[on=true]:text-black">
            {i + 1}
          </span>
          <span className="hidden font-semibold group-data-[on=true]:inline">{s.name}</span>
        </li>
      ))}
    </ol>
  );
}
