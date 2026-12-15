import {
  COMPANY_SIZE_LABEL,
  VALID_DAYS,
  calculateQuote,
  formatDays,
  formatWon,
  roundWon,
  type Answers,
} from "@/lib/pricing";
import { STUDIO_PROFILE } from "@/lib/studio";
import {
  FIELD_LABEL,
  GRADE_LABEL,
  GRADE_YEARS,
  WAGE_SOURCE,
  type StandardComparison,
} from "@/lib/wage-standard";

// 포함 항목 비교 (docs/07 3-2). "플랫폼 저가 상품" 칸은 [가정]이라 공개 전에 근거를 채워야 해요.
const COMPARE_ROWS: [string, string, string][] = [
  ["상담한 사람이 직접 작업", "상품마다 다름", "✓"],
  ["요구사항 정리 (질문 요약)", "✕", "✓"],
  ["시안 / 수정", "1안 / 1–2회가 흔함", "2안 / 2회"],
  ["원본 파일", "추가 비용인 경우 많음", "기본 포함"],
  ["납품 후 수정", "✕", "2주"],
  ["포함 / 미포함 / 가정 명시", "✕", "✓"],
];

export default function QuoteSheet({
  answers,
  issuedAt,
}: {
  answers: Answers;
  /** 저장된 견적서(/q/[번호])는 저장한 날을 발행일로 써요. 없으면 오늘 */
  issuedAt?: string;
}) {
  const q = calculateQuote(answers);
  const today = issuedAt ? new Date(issuedAt) : new Date();
  const validUntil = new Date(today.getTime() + VALID_DAYS * 24 * 60 * 60 * 1000);
  const fmtDate = (d: Date) =>
    d.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" });
  const needsReview = q.reviewReasons.length > 0;
  const name = String(answers.client_name ?? "");

  return (
    <article className="paper rounded-3xl bg-white p-6 shadow-sm sm:p-10">
      {/* 상태 안내 */}
      <div
        className={`no-print mb-8 rounded-2xl px-5 py-4 text-sm leading-relaxed ${
          needsReview ? "bg-tint" : "bg-accent/10"
        }`}
      >
        {needsReview ? (
          <>
            <p className="font-semibold">디자이너가 확인한 뒤 1영업일 안에 확정 견적을 보내드려요.</p>
            <ul className="mt-1 list-disc pl-5 text-soft">
              {q.reviewReasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p className="mt-1 text-soft">아래 금액은 확인 전 예상 금액이에요.</p>
          </>
        ) : (
          <p className="font-semibold">견적서가 준비됐어요. 아래 &lsquo;인쇄·PDF로 저장&rsquo;으로 보관하실 수 있어요.</p>
        )}
      </div>

      {/* 머리말 */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-xs tracking-[0.2em] text-soft">{STUDIO_PROFILE.name}</p>
          <h1 className="mt-1 text-3xl font-bold">견적서</h1>
        </div>
        <dl className="text-right text-sm text-soft">
          <div>
            <dt className="inline">받는 분 </dt>
            <dd className="inline font-medium text-foreground">{name} 님</dd>
          </div>
          <div>
            <dt className="inline">발행일 </dt>
            <dd className="inline">{fmtDate(today)}</dd>
          </div>
          <div>
            <dt className="inline">유효기간 </dt>
            <dd className="inline">{fmtDate(validUntil)}까지</dd>
          </div>
        </dl>
      </header>

      {/* 총액 */}
      <section className="mt-8">
        <p className="text-sm text-soft">총액 (VAT 포함)</p>
        <p className="mt-1 text-4xl font-bold tracking-tight">{formatWon(q.total)}</p>
        <p className="mt-2 text-sm text-soft">
          총 작업 {formatDays(q.totalDays)} × 일단가 {formatWon(q.dayRate)} (
          {COMPANY_SIZE_LABEL[q.companySize]} 기준)
          {q.rush && ` + ${q.rush.label}`}
        </p>
        {q.lowBudget && (
          <p className="mt-3 rounded-xl bg-tint px-4 py-3 text-sm">
            말씀하신 예산보다 금액이 높아요.
            {q.alternative
              ? " 아래에 범위를 줄인 안도 함께 넣었어요."
              : " 범위를 조정하고 싶으시면 편하게 말씀해 주세요."}
          </p>
        )}
      </section>

      {/* 항목 */}
      <section className="mt-8">
        <h2 className="text-sm font-semibold">작업 항목</h2>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-soft">
              <th className="py-2 font-normal">항목</th>
              <th className="py-2 text-right font-normal">수량</th>
              <th className="py-2 text-right font-normal">작업 일수</th>
              <th className="py-2 text-right font-normal">금액</th>
            </tr>
          </thead>
          <tbody>
            {q.lines.map((l, i) => (
              <tr key={i} className="border-b border-line/60">
                <td className="py-2.5 pr-2">{l.label}</td>
                <td className="py-2.5 text-right">{l.qty}</td>
                <td className="py-2.5 text-right">{l.days === null ? "—" : formatDays(l.days)}</td>
                <td className="py-2.5 text-right">
                  {l.amount === null ? "별도 확인" : formatWon(roundWon(l.amount))}
                </td>
              </tr>
            ))}
            {q.rush && (
              <tr className="border-b border-line/60">
                <td className="py-2.5" colSpan={3}>
                  {q.rush.label}
                </td>
                <td className="py-2.5 text-right">{formatWon(roundWon(q.rush.amount))}</td>
              </tr>
            )}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-soft">항목별 금액은 1만 원 단위로 반올림해서 합계와 조금 다를 수 있어요.</p>
      </section>

      {q.alternative && (
        <section className="mt-8 rounded-2xl border border-line p-5">
          <h2 className="text-sm font-semibold">범위를 줄인 안</h2>
          <p className="mt-1 text-sm text-soft">
            추가 항목을 빼고 기본 작업만 하면 {formatDays(q.alternative.totalDays)},{" "}
            <span className="font-semibold text-foreground">{formatWon(q.alternative.total)}</span>이에요.
          </p>
        </section>
      )}

      {q.standard && <StandardBox s={q.standard} />}

      {/* 포함 / 미포함 / 가정 */}
      <section className="mt-8 grid gap-6 sm:grid-cols-3">
        <ListBox title="포함" items={q.includes} />
        <ListBox title="미포함" items={q.excludes} />
        <ListBox title="가정" items={q.assumptions.length ? q.assumptions : ["없음"]} />
      </section>

      {/* 조건 */}
      <section className="mt-8 border-t border-line pt-6 text-sm">
        <h2 className="font-semibold">진행 조건</h2>
        <ul className="mt-2 space-y-1 text-soft">
          <li>지급: 착수금 50% (계약 시) · 잔금 50% (납품 시)</li>
          <li>수정: 2회 포함. 이후 1회당 1일 기준으로 추가돼요.</li>
          <li>위 &lsquo;가정&rsquo;이 달라지면 금액이 바뀔 수 있어요.</li>
        </ul>
      </section>

      {/* 포함 항목 비교 */}
      <section className="mt-8 border-t border-line pt-6">
        <h2 className="text-sm font-semibold">무엇이 다른가요</h2>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-soft">
              <th className="py-2 font-normal">항목</th>
              <th className="py-2 font-normal">플랫폼 저가 상품 (일반적)</th>
              <th className="py-2 font-normal">FLOW STUDIO</th>
            </tr>
          </thead>
          <tbody>
            {COMPARE_ROWS.map(([label, platform, flow]) => (
              <tr key={label} className="border-b border-line/60">
                <td className="py-2.5 pr-2">{label}</td>
                <td className="py-2.5 pr-2 text-soft">{platform}</td>
                <td className="py-2.5 font-medium">{flow}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </article>
  );
}

// 천 원 단위로 보여줘요
const won1k = (n: number) => formatWon(Math.round(n / 1000) * 1000);

function StandardBox({ s }: { s: StandardComparison }) {
  const below = s.percentBelowMin > 0;
  // 막대 길이: 대가기준 최대값을 100%로
  const pct = (n: number) => `${Math.max(4, Math.min(100, (n / s.standardTotal.max) * 100))}%`;
  return (
    <section className="mt-8 rounded-2xl bg-tint p-5 sm:p-6">
      <h2 className="text-sm font-semibold">공공 디자인 대가기준과 비교</h2>
      <p className="mt-1 text-xs text-soft">
        디자이너 경력 {s.careerYears}년 → {GRADE_LABEL[s.grade]} ({GRADE_YEARS[s.grade]}) ·{" "}
        {WAGE_SOURCE.publisher} {WAGE_SOURCE.appliesTo} 노임단가 · 금액은 모두 VAT 별도
      </p>

      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        <Stat label={`하루 인건비 (노임단가 · ${FIELD_LABEL[s.mainField]})`} value={won1k(s.dayWage)} />
        <Stat
          label="대가기준 하루 금액 (제경비·창작료 포함)"
          value={`${won1k(s.dayStandard.min)} – ${won1k(s.dayStandard.max)}`}
        />
        <Stat label="이 견적의 일단가" value={formatWon(s.myDayRate)} strong />
      </dl>

      <div className="mt-5 space-y-2 text-xs">
        <div>
          <div className="flex justify-between text-soft">
            <span>대가기준으로 계산 ({formatDays(s.days)})</span>
            <span>
              {won1k(s.standardTotal.min)} – {won1k(s.standardTotal.max)}
            </span>
          </div>
          <div className="mt-1 h-2.5 rounded-full bg-white">
            <div className="h-2.5 rounded-full bg-foreground/30" style={{ width: pct(s.standardTotal.max) }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between">
            <span className="font-medium">이 견적 ({formatDays(s.days)}, 급행 할증 제외)</span>
            <span className="font-semibold">{won1k(s.myTotal)}</span>
          </div>
          <div className="mt-1 h-2.5 rounded-full bg-white">
            <div className="h-2.5 rounded-full bg-accent" style={{ width: pct(s.myTotal) }} />
          </div>
        </div>
      </div>

      <p className="mt-4 text-sm">
        {below ? (
          <>
            같은 작업을 공공 대가기준으로 계산한 최저 금액보다{" "}
            <span className="font-semibold">약 {s.percentBelowMin}% 낮아요.</span>
          </>
        ) : (
          <>공공 대가기준으로 계산한 금액 범위 안에 있어요.</>
        )}
      </p>

      <p className="mt-3 text-[11px] leading-relaxed text-soft">
        노임단가는 디자이너 인건비만 계산한 금액이에요. 공공 대가기준은 인건비에 제경비(110–120%)와
        창작료(20–40%)를 더해 계산해요 (직접경비 제외). 등급은 경력 연차로만 정했고, 작업 종류는 브랜딩 →
        시각(B.I), 웹 → 서비스·경험, 상세페이지·인쇄 → 시각(E.G), 패키지 → 패키지 분야로 비교했어요. 출처:{" "}
        <a href={WAGE_SOURCE.url} className="underline" target="_blank" rel="noreferrer">
          디자인대가기준종합정보시스템
        </a>
      </p>
    </section>
  );
}

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`rounded-xl px-4 py-3 ${strong ? "bg-accent/10" : "bg-white"}`}>
      <dt className="text-[11px] text-soft">{label}</dt>
      <dd className={`mt-1 text-base ${strong ? "font-bold text-accent" : "font-semibold"}`}>{value}</dd>
    </div>
  );
}

function ListBox({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-2 space-y-1 text-sm text-soft">
        {items.map((i) => (
          <li key={i}>· {i}</li>
        ))}
      </ul>
    </div>
  );
}
