import {
  COMPANY_SIZE_LABEL,
  VALID_DAYS,
  calculateQuote,
  formatDays,
  formatWon,
  roundWon,
  type Answers,
} from "@/lib/pricing";
import { DEPOSIT_AMOUNT, depositTerms } from "@/lib/deposit";
import { formatDate } from "@/lib/schedule";
import { STUDIO_PROFILE } from "@/lib/studio";
import {
  FIELD_LABEL,
  GRADE_LABEL,
  GRADE_YEARS,
  WAGE_SOURCE,
  type StandardComparison,
} from "@/lib/wage-standard";
import PrintOpen from "./PrintOpen";

// 포함 항목 비교 (docs/07 3-2). "플랫폼 저가 상품" 칸은 [가정]이라 공개 전에 근거를 채워야 해요.
const compareRows = (unlimited: boolean): [string, string, string][] => [
  ["상담한 사람이 직접 작업", "상품마다 다름", "✓"],
  ["요구사항 정리 (질문 요약)", "✕", "✓"],
  ["시안 / 수정", "1안 / 1–2회가 흔함", unlimited ? "2안 / 기간 안 제한 없음" : "2안 / 2회"],
  ["원본 파일", "추가 비용인 경우 많음", "기본 포함"],
  ["납품 후 수정", "✕", "2주"],
  ["포함 / 미포함 / 가정 명시", "✕", "✓"],
];

/** 괄호 설명을 뺀 짧은 작업 이름. 세 개부터는 "외 n개"로 줄여요 */
function shortWork(labels: string[]) {
  const names = labels.map((l) => l.replace(/\s*\(.*\)$/, ""));
  return names.length <= 2 ? names.join(", ") : `${names.slice(0, 2).join(", ")} 외\u00a0${names.length - 2}개`;
}

/**
 * 견적서. 위에는 금액·작업·기간만 크게 보여주고, 나머지는 접어 둬요.
 * 인쇄할 때는 PrintOpen이 모두 펼쳐요.
 */
export default function QuoteSheet({
  answers,
  issuedAt,
  paid = false,
  aiFlagged = false,
  children,
}: {
  answers: Answers;
  /** 저장된 견적서(/q/[번호])는 저장한 날을 발행일로 써요. 없으면 오늘 */
  issuedAt?: string;
  /** [S8] 예약금을 냈으면 할인된 금액을 총액으로 보여줘요 */
  paid?: boolean;
  /** AI 검토에서 확인할 점이 나왔는지. 내용은 고객에게 보여주지 않고 견적함에서만 봐요 */
  aiFlagged?: boolean;
  /** 금액 바로 아래에 넣을 것 (예약금 결제) */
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

  return (
    <article className="paper rounded-3xl bg-white p-6 shadow-sm sm:p-10">
      <PrintOpen />
      <header>
        <h1 className="text-base font-semibold">{name} 님 견적서</h1>
        <p className="mt-6 text-sm text-soft">
          {needsReview ? "예상 금액" : "총액"} (VAT 포함){deposit && " · 예약금 5% 할인 적용"}
        </p>
        <p className="mt-1 text-4xl font-bold tracking-tight sm:text-5xl">
          {formatWon(deposit ? deposit.discountedTotal : q.total)}
        </p>
        {deposit && (
          <p className="mt-2 text-sm text-soft">
            <s>{formatWon(q.total)}</s> · 예약금 {formatWon(DEPOSIT_AMOUNT)} 결제 완료 · 남은 금액{" "}
            <strong className="text-foreground">{formatWon(deposit.rest)}</strong>
          </p>
        )}
      </header>

      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-base">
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
        {q.earlyStart && (
          <>
            <dt className="text-soft">시작일 할증</dt>
            <dd className="font-medium">담당자와 통화 후 확정</dd>
          </>
        )}
        <dt className="text-soft">유효기간</dt>
        <dd className="font-medium">{fmtDate(validUntil)}까지</dd>
      </dl>

      {needsReview && (
        <p className="mt-6 rounded-xl bg-tint px-4 py-3 text-sm">
          {q.earlyStart
            ? "희망하신 시작일은 May에게 확인이 필요해요. 위 금액에는 시작일 할증이 들어 있지 않고, 담당자와 통화한 뒤 일정과 금액을 확정해요."
            : "디자이너가 확인한 뒤 1영업일 안에 확정 견적을 보내드려요."}
        </p>
      )}

      {children}

      <div className="mt-8 border-t border-line">
        <Fold title="항목별 금액" hint={`${q.lines.length}개`}>
          <table className="w-full">
            <thead>
              <tr className="border-b border-line text-left text-soft">
                <th className="py-2 font-normal">항목</th>
                <th className="py-2 pl-2 text-right font-normal whitespace-nowrap">일수</th>
                <th className="py-2 pl-2 text-right font-normal">금액</th>
              </tr>
            </thead>
            <tbody>
              {q.lines.map((l, i) => (
                <tr key={i} className="border-b border-line/60">
                  <td className="py-2.5 pr-2">
                    {l.label}
                    {l.qty > 1 && ` × ${l.qty}`}
                  </td>
                  <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                    {l.days === null ? "—" : formatDays(l.days)}
                  </td>
                  <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                    {l.amount === null ? "별도 확인" : formatWon(roundWon(l.amount))}
                  </td>
                </tr>
              ))}
              {q.rush && (
                <tr className="border-b border-line/60">
                  <td className="py-2.5" colSpan={2}>
                    {q.rush.label}
                  </td>
                  <td className="py-2.5 pl-2 text-right whitespace-nowrap">{formatWon(roundWon(q.rush.amount))}</td>
                </tr>
              )}
            </tbody>
          </table>
          <p className="mt-3 text-soft">
            하루 {formatWon(q.dayRate)} ({COMPANY_SIZE_LABEL[q.companySize]} 기준)으로 계산했어요. 항목별 금액은 1만
            원 단위로 반올림해서 합계와 조금 다를 수 있어요.
          </p>
        </Fold>

        {q.alternative && (
          <Fold title="범위를 줄이면" hint={formatWon(q.alternative.total)}>
            <p className="text-soft">
              {q.lowBudget && "말씀하신 예산보다 금액이 높아서 함께 계산했어요. "}
              추가 항목을 빼고 기본 작업만 하면 {formatDays(q.alternative.totalDays)},{" "}
              <strong className="text-foreground">{formatWon(q.alternative.total)}</strong>이에요.
            </p>
          </Fold>
        )}

        <Fold title="포함 · 미포함 · 가정">
          <div className="grid gap-6 sm:grid-cols-3">
            <ListBox title="포함" items={q.includes} />
            <ListBox title="미포함" items={q.excludes} />
            <ListBox title="가정" items={q.assumptions.length ? q.assumptions : ["없음"]} />
          </div>
        </Fold>

        <Fold title="지급 · 수정 조건">
          <ul className="space-y-1 text-soft">
            <li>· 지급: 착수금 50% (계약 시), 잔금 50% (납품 시)</li>
            {deposit && <li>· 예약금 {formatWon(DEPOSIT_AMOUNT)}은 착수금에서 빼요.</li>}
            <li>
              · 수정:{" "}
              {q.unlimitedRevisions
                ? "작업 기간 안에는 횟수 제한 없이 해 드려요. 기간이 지나면 1회당 1일 기준으로 추가돼요."
                : "2회 포함. 이후 1회당 1일 기준으로 추가돼요."}
            </li>
            <li>· &lsquo;가정&rsquo;이 달라지면 금액이 바뀔 수 있어요.</li>
            <li>
              · 발행일 {fmtDate(today)}, {STUDIO_PROFILE.name}
            </li>
          </ul>
        </Fold>

        <Fold title="이 금액, 적당한가요?">
          {q.standard && <StandardBox s={q.standard} />}
          <table className={`w-full ${q.standard ? "mt-6" : ""}`}>
            <thead>
              <tr className="border-b border-line text-left text-soft">
                <th className="py-2 font-normal">항목</th>
                <th className="py-2 font-normal">플랫폼 저가 상품 (일반적)</th>
                <th className="py-2 font-normal">FLOW STUDIO</th>
              </tr>
            </thead>
            <tbody>
              {compareRows(q.unlimitedRevisions).map(([label, platform, flow]) => (
                <tr key={label} className="border-b border-line/60">
                  <td className="py-2.5 pr-2">{label}</td>
                  <td className="py-2.5 pr-2 text-soft">{platform}</td>
                  <td className="py-2.5 font-medium">{flow}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Fold>
      </div>
    </article>
  );
}

/** 접었다 펴는 칸. 키보드로도 열려요 */
function Fold({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <details className="group border-b border-line text-sm leading-relaxed">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 text-base font-semibold [&::-webkit-details-marker]:hidden">
        <span className="flex-1">{title}</span>
        {hint && <span className="text-sm font-normal text-soft">{hint}</span>}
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
      <div className="pb-6">{children}</div>
    </details>
  );
}

// 천 원 단위로 보여줘요
const won1k = (n: number) => formatWon(Math.round(n / 1000) * 1000);

function StandardBox({ s }: { s: StandardComparison }) {
  const below = s.percentBelowMin > 0;
  // 막대 길이: 대가기준 최대값을 100%로
  const pct = (n: number) => `${Math.max(4, Math.min(100, (n / s.standardTotal.max) * 100))}%`;
  return (
    <section className="rounded-2xl bg-tint p-5 sm:p-6">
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
