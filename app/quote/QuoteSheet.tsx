import {
  COMPANY_SIZE_LABEL,
  VALID_DAYS,
  calculateQuote,
  formatDays,
  formatWon,
  priceAnswers,
  roundWon,
  type Answers,
  type Quote,
} from "@/lib/pricing";
import { DEPOSIT_AMOUNT, depositTerms } from "@/lib/deposit";
import { activeQuestions, answerLabel, isAppRequest } from "@/lib/questions";
import { formatDate } from "@/lib/schedule";
import { FLOW_STUDIO, isFlatRate, quoteBase, type Studio } from "@/lib/studio";
import {
  WAGE_SOURCE,
  meetsWage,
  type StandardComparison,
} from "@/lib/wage-standard";
import PrintOpen from "./PrintOpen";
import ScopePicker from "./ScopePicker";
import SectionNav from "./SectionNav";

/** 아래쪽 이동 메뉴의 순서 */
const SECTIONS = [
  { id: "q-total", label: "금액" },
  { id: "q-items", label: "항목" },
  { id: "q-scope", label: "범위" },
  { id: "q-terms", label: "조건" },
  { id: "q-compare", label: "비교" },
];
const SECTIONS_NO_SCOPE = SECTIONS.filter((s) => s.id !== "q-scope");

/** 섹션 하나. 위쪽 메뉴에 가리지 않게 이동 위치를 띄워요 */
const CARD = "scroll-mt-20 rounded-2xl bg-white p-5 shadow-sm sm:p-7";
const TITLE = "text-base font-bold tracking-[-0.02em]";

// 포함 항목 비교 (docs/07 3-2). "플랫폼 저가 상품" 칸은 [가정]이라 공개 전에 근거를 채워야 해요.
const compareRows = (unlimited: boolean): [string, string, string][] => [
  ["상담한 사람이 직접 작업", "상품마다 다름", "✓"],
  ["요구사항 정리 (질문 요약)", "✕", "✓"],
  ["시안 / 수정", "1안 / 1–2회가 흔함", unlimited ? "2안 / 기간 내 제한 없음" : "2안 / 2회"],
  ["원본 파일", "추가 비용인 경우 많음", "기본 포함"],
  ["납품 후 수정", "✕", unlimited ? "7일" : "2주"],
  ["포함 / 미포함 / 가정 명시", "✕", "✓"],
];

/** 착수금과 잔금 나누기 */
const payment = (upfront: number) =>
  [upfront > 0 && `착수금 ${upfront}% (계약 시)`, upfront < 100 && `잔금 ${100 - upfront}% (납품 시)`].filter(Boolean).join(", ");

/** 괄호 설명을 뺀 짧은 작업 이름. 세 개부터는 "외 n개"로 줄여요 */
function shortWork(labels: string[]) {
  const names = labels.map((l) => l.replace(/\s*\(.*\)$/, ""));
  return names.length <= 2 ? names.join(", ") : `${names.slice(0, 2).join(", ")} 외\u00a0${names.length - 2}개`;
}

/**
 * 견적서. 금액, 항목, 범위, 조건, 비교를 카드로 나누고 아래쪽 메뉴로 오가요. 긴 내용은 접어 둬요.
 * 인쇄할 때는 PrintOpen이 모두 펼쳐요.
 */
export default function QuoteSheet({
  studio = FLOW_STUDIO,
  answers,
  issuedAt,
  paid = false,
  aiFlagged = false,
  quoteId,
  expired = false,
  children,
}: {
  studio?: Studio;
  answers: Answers;
  /** 저장된 견적서(/q/[번호])는 저장한 날을 발행일로 써요. 없으면 오늘 */
  issuedAt?: string;
  /** [S8] 예약금을 냈으면 할인된 금액을 총액으로 보여줘요. 결제 알림을 받게 되면 써요 (D24) */
  paid?: boolean;
  /** AI 검토에서 확인할 점이 나왔는지. 내용은 고객에게 보여주지 않고 견적함에서만 봐요 */
  aiFlagged?: boolean;
  /** 저장된 견적 번호. 있어야 줄인 범위로 새 견적을 받을 수 있어요 */
  quoteId?: string;
  /** 유효기간이 지났는지 */
  expired?: boolean;
  /** 항목별 금액 바로 아래에 넣을 것 (예약금 결제) */
  children?: React.ReactNode;
}) {
  const q = calculateQuote(answers);
  const today = issuedAt ? new Date(issuedAt) : new Date();
  const validUntil = new Date(today.getTime() + VALID_DAYS * 24 * 60 * 60 * 1000);
  const fmtDate = (d: Date) =>
    d.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Seoul" });
  const needsReview = aiFlagged || q.reviewReasons.length > 0;
  const name = String(answers.client_name ?? "");
  const deposit = paid ? depositTerms(q.total) : null;

  const base = quoteBase(studio.slug);
  // 답장 시간은 FLOW STUDIO의 약속이라, 다른 디자이너 견적에는 적지 않아요
  const soon = q.terms ? "" : "1영업일 안에 ";

  if (q.noPrice) return <CustomNotice studio={studio} soon={soon} answers={answers} earlyStart={q.earlyStart} />;

  // 일단가가 KOSA 평균 이상이면 비교 대신 경력으로 설명해요 (D45)
  const showCareer = meetsWage(q.dayRate);
  const overBudget = q.budgetMax !== null && q.budgetMax < q.total;
  // 뺄 수 있는 게 있을 때만 범위 칸을 보여줘요
  const canScope = !paid && (q.lines.length > 1 || q.lines.some((l) => l.qty > 1));

  return (
    <article className="paper space-y-3 text-sm leading-relaxed tracking-[-0.01em]">
      <PrintOpen />
      <SectionNav items={canScope ? SECTIONS : SECTIONS_NO_SCOPE} />

      <section id="q-total" className={CARD}>
        {q.terms && (
          <div className="mb-5 flex items-center gap-3 border-b border-line pb-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- DB에 저장된 작은 그림이에요 */}
            {studio.logo && <img src={studio.logo} alt="" className="h-9 max-w-32 object-contain object-left" />}
            <p className="font-bold">{studio.name}</p>
          </div>
        )}
        <h1 className="font-semibold">{name} 님 견적서</h1>
        <p className="mt-4 text-xs text-soft">
          {needsReview ? "예상 금액" : "총액"} (VAT 포함){deposit && " · 예약금 5% 할인 적용"}
        </p>
        <p className="mt-0.5 text-3xl font-bold tracking-[-0.03em] tabular-nums sm:text-4xl">
          {formatWon(deposit ? deposit.discountedTotal : q.total)}
        </p>
        {deposit && (
          <p className="mt-2 text-xs text-soft">
            <s>{formatWon(q.total)}</s> · 예약금 {formatWon(DEPOSIT_AMOUNT)} 결제 완료 · 남은 금액{" "}
            <strong className="text-foreground">{formatWon(deposit.rest)}</strong>
          </p>
        )}
        {typeof answers.scope_from === "string" && (
          <p className="mt-1 text-xs text-soft">
            범위를 줄인 견적이에요.{" "}
            <a href={`${base}${answers.scope_from}`} className="no-print inline-block py-2 underline underline-offset-4">
              처음 견적 보기
            </a>
          </p>
        )}

        <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 border-t border-line pt-4">
          <dt className="text-soft">작업</dt>
          <dd className="font-medium">{shortWork(q.lines.map((l) => l.label))}</dd>
          <dt className="text-soft">작업 기간</dt>
          <dd className="font-medium">{formatDays(q.totalDays)}</dd>
          {answers.start_date && (
            <>
              <dt className="text-soft">시작 희망일</dt>
              <dd className="font-medium">{formatDate(String(answers.start_date))}</dd>
            </>
          )}
          {q.earlySurcharge && (
            <>
              <dt className="text-soft">시작일 할증</dt>
              <dd className="font-medium">{studio.designer} 디자이너와 통화 후 확정</dd>
            </>
          )}
          <dt className="text-soft">유효기간</dt>
          <dd className="font-medium">{fmtDate(validUntil)}까지</dd>
        </dl>

        {needsReview && (
          <p className="mt-4 rounded-xl bg-tint px-4 py-3 text-xs leading-relaxed">
            {q.earlySurcharge
              ? `희망하신 시작일은 일정 확인이 필요해요. 위 금액에는 시작일 할증이 들어 있지 않고, ${studio.designer} 디자이너와 통화한 뒤 일정과 금액을 확정해요.`
              : q.earlyStart
                ? `희망하신 시작일은 일정 확인이 필요해요. ${studio.designer} 디자이너와 통화한 뒤 일정을 확정해요.`
                : `디자이너가 확인한 뒤 ${soon}확정 견적을 보내드려요.`}
          </p>
        )}
      </section>

      <section id="q-items" className={CARD}>
        <h2 className={TITLE}>항목별 금액</h2>
        <div className="mt-2">
          <ItemTable q={q} />
        </div>
        <p className="mt-3 text-xs text-soft">
          하루 {formatWon(q.dayRate)}{!isFlatRate(q.terms) && ` (${COMPANY_SIZE_LABEL[q.companySize]} 기준)`}으로 계산했어요. 항목별 금액은 1만 원
          단위로 반올림해서 합계와 조금 다를 수 있어요.
        </p>
        {children}
      </section>

      {canScope && (
        <section id="q-scope" className={`${CARD} no-print`}>
          <Fold title="범위 조절하기" hint={overBudget ? "예산에 맞춰 보세요" : "항목별로 빼 보기"} open={overBudget}>
            <ScopePicker key={quoteId} answers={priceAnswers(answers)} base={base} quoteId={quoteId} expired={expired} />
          </Fold>
        </section>
      )}

      <section id="q-terms" className={CARD}>
        <Fold title="포함 내용과 조건" hint="지급 · 수정">
          <div className="grid gap-5 sm:grid-cols-3">
            <ListBox title="포함" items={q.includes} />
            <ListBox title="미포함" items={q.excludes} />
            <ListBox title="가정" items={q.assumptions.length ? q.assumptions : ["없음"]} />
          </div>
          <h3 className="mt-5 font-semibold">지급 · 수정 조건</h3>
          <ul className="mt-1.5 space-y-1 text-soft">
            <li>· 지급: {payment(q.terms?.upfront ?? 50)}</li>
            {deposit && <li>· 예약금 {formatWon(DEPOSIT_AMOUNT)}은 착수금에서 빼요.</li>}
            <li>
              · 수정:{" "}
              {q.terms
                ? `${q.unlimitedRevisions ? "작업 기간 내에는 횟수 제한 없이 해 드려요." : `${q.terms.revisions}회 포함.`} 그 뒤의 수정은 범위에 따라 추가 비용을 안내해 드려요.`
                : q.unlimitedRevisions
                ? "작업 기간 내에는 횟수 제한 없이 해 드려요. 기간이 지나면 1회당 1일 기준으로 추가돼요."
                : "2회 포함. 이후 1회당 1일 기준으로 추가돼요."}
            </li>
            <li>· &lsquo;가정&rsquo;이 달라지면 금액이 바뀔 수 있어요.</li>
            <li>
              · 발행일 {fmtDate(today)}, {studio.name}
            </li>
            {studio.email && <li>· 문의: {studio.email}</li>}
          </ul>
        </Fold>
      </section>

      <section id="q-compare" className={CARD}>
        <Fold title="이 금액, 적당한가요?" hint={showCareer ? "디자이너 경력" : "KOSA 인건비와 비교"}>
          {showCareer ? <CareerBox studio={studio} includes={q.includes} /> : q.standard && <StandardBox s={q.standard} rushed={q.rush !== null} />}
          {/* 저가 상품과의 비교는 FLOW STUDIO 작업 방식이라, 다른 디자이너 견적에는 넣지 않아요 */}
          {!q.terms && <table className="mt-5 w-full">
            <thead>
              <tr className="border-b border-line text-left text-xs text-soft">
                <th className="py-2 font-normal">항목</th>
                <th className="py-2 font-normal">플랫폼 저가 상품 (일반적)</th>
                <th className="py-2 font-normal">FLOW STUDIO</th>
              </tr>
            </thead>
            <tbody>
              {compareRows(q.unlimitedRevisions).map(([label, platform, flow]) => (
                <tr key={label} className="border-b border-line/60">
                  <td className="py-2 pr-2">{label}</td>
                  <td className="py-2 pr-2 text-soft">{platform}</td>
                  <td className="py-2 font-medium">{flow}</td>
                </tr>
              ))}
            </tbody>
          </table>}
        </Fold>
      </section>
    </article>
  );
}

/** 항목별 일수와 금액 */
function ItemTable({ q }: { q: Quote }) {
  const num = "py-2 pl-2 text-right whitespace-nowrap align-top tabular-nums";
  return (
    <table className="w-full">
      <thead>
        <tr className="border-b border-line text-left text-xs text-soft">
          <th className="py-2 font-normal">항목</th>
          <th className="py-2 pl-2 text-right font-normal whitespace-nowrap">일수</th>
          <th className="py-2 pl-2 text-right font-normal">금액</th>
        </tr>
      </thead>
      <tbody>
        {q.lines.map((l) => (
          <tr key={l.id} className="border-b border-line/60">
            <td className="py-2 pr-2">
              {l.label}
              {l.qty > 1 && ` × ${l.qty}`}
            </td>
            <td className={num}>{l.days === null ? "—" : formatDays(l.days)}</td>
            <td className={num}>{l.amount === null ? "별도 확인" : formatWon(roundWon(l.amount))}</td>
          </tr>
        ))}
        {q.rush && (
          <tr className="border-b border-line/60">
            <td className="py-2 pr-2" colSpan={2}>
              {q.rush.label}
            </td>
            <td className={num}>{formatWon(roundWon(q.rush.amount))}</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

/** 앱 의뢰에 금액 대신 보여주는 안내. 함께 고른 다른 작업의 금액도 보여주지 않아요 */
function CustomNotice({ studio, soon, answers, earlyStart }: { studio: Studio; soon: string; answers: Answers; earlyStart: boolean }) {
  const isApp = isAppRequest(answers);
  const rows = activeQuestions(answers).filter((x) => ["service_types", "other_work", "start_date", "deadline", "budget_range"].includes(x.id) && answers[x.id]);
  return (
    <article className="paper rounded-3xl bg-white p-6 shadow-sm sm:p-10">
      <h1 className="text-base font-semibold">{String(answers.client_name ?? "")} 님 {isApp ? "앱 의뢰" : "작업 의뢰"}</h1>
      <p className="mt-6 text-2xl leading-snug font-bold tracking-tight break-keep sm:text-3xl">
        {isApp ? "앱은" : "이 작업은"} 범위를 확인한 뒤 따로 견적을 드려요
      </p>
      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-base">
        {rows.map((x) => (
          <div key={x.id} className="contents">
            <dt className="text-soft">{x.summaryLabel}</dt>
            <dd className="font-medium">{answerLabel(x, answers[x.id])}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 rounded-xl bg-tint px-4 py-3 text-sm">
        {earlyStart
          ? `희망하신 시작일은 일정 확인이 필요해요. ${studio.designer} 디자이너와 통화하면서 범위와 일정을 함께 정할게요.`
          : `디자이너가 의뢰 내용을 읽고 ${soon}이메일로 연락드려요. ${isApp ? "화면 수와 필요한 기능을" : "작업 범위를"} 함께 정한 뒤 금액을 알려드릴게요.`}
      </p>
    </article>
  );
}

/** 접었다 펴는 칸. 키보드로도 열려요 */
function Fold({ title, hint, open, children }: { title: string; hint?: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group -my-2">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
        <h2 className={`flex-1 ${TITLE}`}>{title}</h2>
        {hint && <span className="text-xs text-soft">{hint}</span>}
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          aria-hidden
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="no-print shrink-0 text-soft transition group-open:rotate-180"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="py-2">{children}</div>
    </details>
  );
}

// 천 원 단위로 보여줘요
const won1k = (n: number) => formatWon(Math.round(n / 1000) * 1000);

/** 일단가가 평균 이상일 때: 누가 작업하고 무엇이 들어 있는지 보여줘요 */
function CareerBox({ studio, includes }: { studio: Studio; includes: string[] }) {
  return (
    <section className="rounded-2xl bg-tint p-4 sm:p-5">
      <h3 className="text-base font-bold break-keep">
        {studio.career ? `실무 경력 ${studio.career}, ${studio.designer} 디자이너가 맡아요` : `${studio.designer} 디자이너가 맡아요`}
      </h3>
      {studio.works && (
        <ul className="mt-3 space-y-2">
          {studio.works.map((w) => (
            <li key={w} className="rounded-xl bg-white px-4 py-3">
              {w}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-xs text-soft">이 금액에 들어 있어요</p>
      <ul className="mt-1 space-y-1">
        {includes.map((i) => (
          <li key={i}>✓ {i}</li>
        ))}
      </ul>
    </section>
  );
}

function StandardBox({ s, rushed }: { s: StandardComparison; rushed: boolean }) {
  // 막대 길이: 둘 중 큰 금액을 100%로
  const pct = (n: number) => `${Math.max(4, Math.min(100, (n / Math.max(s.wageTotal, s.myTotal)) * 100))}%`;
  return (
    <section className="rounded-2xl bg-tint p-4 sm:p-5">
      <h3 className="font-semibold">KOSA 평균 인건비와 비교</h3>
      <p className="mt-1 text-xs text-soft">
        {WAGE_SOURCE.publisher} {WAGE_SOURCE.title} · {WAGE_SOURCE.job} · {WAGE_SOURCE.appliesTo} · 금액은 모두 VAT 별도
      </p>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <Stat label="KOSA 하루 평균 인건비" value={won1k(s.dayWage)} />
        <Stat label="이 견적의 일단가" value={formatWon(s.myDayRate)} strong />
      </dl>

      <div className="mt-5 space-y-2 text-xs">
        <div>
          <div className="flex justify-between text-soft">
            <span>KOSA 평균 인건비 ({formatDays(s.days)})</span>
            <span>{won1k(s.wageTotal)}</span>
          </div>
          <div className="mt-1 h-2.5 rounded-full bg-white">
            <div className="h-2.5 rounded-full bg-foreground/30" style={{ width: pct(s.wageTotal) }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between">
            <span className="font-medium">이 견적 ({formatDays(s.days)}{rushed && ", 급행 할증 제외"})</span>
            <span className="font-semibold">{won1k(s.myTotal)}</span>
          </div>
          <div className="mt-1 h-2.5 rounded-full bg-white">
            <div className="h-2.5 rounded-full bg-accent" style={{ width: pct(s.myTotal) }} />
          </div>
        </div>
      </div>

      {/* KOSA 인건비보다 높을 때는 퍼센트 문장을 보여주지 않아요 (D34) */}
      {s.percentBelow > 0 && (
        <p className="mt-4">
          같은 일수의 KOSA 평균 인건비보다 <span className="font-semibold">약 {s.percentBelow}% 낮아요.</span>
        </p>
      )}

      <p className="mt-3 text-[11px] leading-relaxed text-soft">
        KOSA 평균임금에는 회사 운영비와 이윤이 들어 있지 않아요. 소프트웨어 직군 기준이라, 브랜딩·인쇄 같은
        작업에는 참고로만 봐 주세요. 출처:{" "}
        <a href={WAGE_SOURCE.url} className="underline" target="_blank" rel="noreferrer">
          {WAGE_SOURCE.publisher}
        </a>
      </p>
    </section>
  );
}

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`rounded-xl px-4 py-3 ${strong ? "bg-accent/10" : "bg-white"}`}>
      <dt className="text-[11px] text-soft">{label}</dt>
      <dd className={`mt-0.5 text-sm ${strong ? "font-bold text-accent" : "font-semibold"}`}>{value}</dd>
    </div>
  );
}

function ListBox({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="font-semibold">{title}</h3>
      <ul className="mt-1.5 space-y-1 text-soft">
        {items.map((i) => (
          <li key={i}>· {i}</li>
        ))}
      </ul>
    </div>
  );
}
