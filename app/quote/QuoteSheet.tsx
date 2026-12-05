import {
  COMPANY_SIZE_LABEL,
  VALID_DAYS,
  calculateQuote,
  formatDays,
  formatWon,
  roundWon,
  type Answers,
} from "@/lib/pricing";

// 포함 항목 비교 (docs/07 3-2). "플랫폼 저가 상품" 칸은 [가정]이라 공개 전에 근거를 채워야 해요.
const COMPARE_ROWS: [string, string, string][] = [
  ["상담한 사람이 직접 작업", "상품마다 다름", "✓"],
  ["요구사항 정리 (질문 요약)", "✕", "✓"],
  ["시안 / 수정", "1안 / 1–2회가 흔함", "2안 / 2회"],
  ["원본 파일", "추가 비용인 경우 많음", "기본 포함"],
  ["납품 후 수정", "✕", "2주"],
  ["포함 / 미포함 / 가정 명시", "✕", "✓"],
];

export default function QuoteSheet({ answers }: { answers: Answers }) {
  const q = calculateQuote(answers);
  const today = new Date();
  const validUntil = new Date(today.getTime() + VALID_DAYS * 24 * 60 * 60 * 1000);
  const fmtDate = (d: Date) =>
    d.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" });
  const needsReview = q.reviewReasons.length > 0;
  const name = String(answers.client_name ?? "");

  return (
    <article className="rounded-3xl bg-white p-6 shadow-sm sm:p-10">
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
          <p className="text-xs tracking-[0.2em] text-soft">FLOW STUDIO</p>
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
