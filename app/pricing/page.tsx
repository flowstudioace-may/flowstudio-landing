import type { Metadata } from "next";
import Link from "next/link";
import { BASIC, CHECKED, COMPARE, PLANS, PRO, PRO_AT_BASIC, TERMS, TERM_COMPARE, TERM_MONTHLY, off, won } from "@/lib/plans";
import { CONTACT_EMAIL } from "@/lib/site";
import PlanTabs from "./PlanTabs";

export const metadata: Metadata = {
  title: "FAIRQUOTE 요금제",
  description: "FAIRQUOTE의 건수별·기간별 요금제(출시 예정)와 환불 규칙이에요.",
  // 출시 전이라 검색에는 나오지 않게 해요
  robots: { index: false },
};

const Was = ({ price }: { price: number }) => (
  <del className="text-soft">
    <span className="sr-only">비교 가격 </span>
    {won(price)}
  </del>
);
const Off = ({ percent }: { percent: number }) => (
  <span className="rounded-full bg-tint px-2.5 py-0.5 text-sm font-bold text-accent-dark">{percent}% 저렴</span>
);
const cell = "border-b border-line px-3 py-3 text-left align-top";

type Row = { label: string; rival: number; rivalNote: string; ours: number; oursNote: string };

const Compare = ({ head, rows }: { head: string; rows: Row[] }) => (
  <>
    {/* 휴대폰: 옆으로 밀지 않게 카드로 보여줘요 */}
    <ul className="mt-5 space-y-3 sm:hidden">
      {rows.map((r) => (
        <li key={r.label} className="rounded-2xl border border-line bg-raised p-4">
          <div className="flex items-center justify-between gap-2">
            <b>
              {head} {r.label}
            </b>
            <Off percent={off(r.ours, r.rival)} />
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <dt className="text-sm text-soft">타 업체</dt>
              <dd>
                {won(r.rival)}
                <span className="block text-sm text-soft">{r.rivalNote}</span>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-soft">FAIRQUOTE</dt>
              <dd>
                <b>{won(r.ours)}</b>
                <span className="block text-sm text-soft">{r.oursNote}</span>
              </dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
    <div className="mt-5 hidden overflow-x-auto rounded-2xl border border-line bg-raised sm:block">
      <table className="w-full border-collapse">
        <thead className="bg-tint">
          <tr>
            {[head, "타 업체", "FAIRQUOTE", "차이"].map((h) => (
              <th key={h} scope="col" className={cell}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row" className={cell}>{r.label}</th>
              <td className={cell}>
                {won(r.rival)}
                <span className="block text-sm text-soft">{r.rivalNote}</span>
              </td>
              <td className={cell}>
                <b>{won(r.ours)}</b>
                <span className="block text-sm text-soft">{r.oursNote}</span>
              </td>
              <td className={cell}>
                <Off percent={off(r.ours, r.rival)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>
);

/** 결제 기능이 아직 없어서, 모든 카드의 버튼은 무료 Beta 가입으로 가요 */
const Start = ({ main }: { main: boolean }) => (
  <Link
    href="/join"
    className={`mt-auto inline-flex min-h-12 items-center justify-center rounded-full px-5 font-semibold transition-colors ${main ? "bg-accent-dark text-white hover:bg-accent" : "border border-line group-hover:border-accent-dark group-hover:bg-accent-dark group-hover:text-white group-focus-within:bg-accent-dark group-focus-within:text-white"}`}
  >
    무료 Beta로 시작하기
  </Link>
);

/** 요금제 안내 (docs/decisions.md D54). 결제 기능은 아직 없어요 */
export default function PricingPage() {
  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-4xl px-4 py-16">
        <div className="rounded-3xl bg-[linear-gradient(180deg,#aebdf7,#c3ccfa)] px-6 py-10 text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">FAIRQUOTE 요금제</h1>
          <p className="mt-3 text-foreground/80">일하는 만큼 고르고, 길게 쓰면 더 저렴하게</p>
        </div>
        <p className="mt-3 rounded-2xl bg-[linear-gradient(180deg,#d6dcfb,#e7eafd)] px-5 py-4 leading-relaxed">
          <b>출시 예정이에요.</b> 지금은 결제를 받지 않고 무료 Beta로 운영해요. 전자서명 계약도 준비 중이며, 가격과 구성은 바뀔 수 있어요.
        </p>

        <PlanTabs
          count={
            <>
        <p className="mt-6 text-soft">월 요금, VAT 포함</p>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          {PLANS.map((p) => (
            <li key={p.id} className={`group relative flex flex-col rounded-2xl p-6 transition hover:border-accent hover:shadow-xl motion-safe:hover:-translate-y-1 focus-within:border-accent ${p === PRO ? "border-2 border-accent bg-[linear-gradient(180deg,#eef3ff,#fff_60%)] shadow-lg" : "border border-line bg-raised"}`}>
              {p === PRO && <span className="absolute -top-3 left-6 rounded-full bg-accent-dark px-3 py-1 text-xs font-bold text-white">추천</span>}
              <h3 className="text-xl font-bold">{p.name}</h3>
              <p className="mt-1 text-soft">{p.desc}</p>
              {p === PRO && (
                <p className="mt-4 flex flex-wrap items-center gap-2">
                  <Was price={PRO_AT_BASIC} />
                  <Off percent={off(PRO.price, PRO_AT_BASIC)} />
                </p>
              )}
              <p className={p === PRO ? "mt-1" : "mt-4"}>
                <b className="text-3xl">{won(p.price)}</b> <span className="text-soft">/ 월</span>
              </p>
              <ul className="mt-4 mb-6 space-y-1 leading-relaxed">
                <li>견적 월 {p.quotes}건</li>
                <li>전자서명 계약 월 {p.signs}건</li>
                <li>{p.brand ? "내 로고와 브랜드 색" : "기본 디자인"}</li>
              </ul>
              <Start main={p === PRO} />
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-soft">
          프로의 취소선 가격은 견적 {PRO.quotes}건을 베이직 단가(10건에 {won(BASIC.price)})로 계산한 금액이에요. 실제로 판매한 적 있는 가격이 아니에요.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-soft">요금제를 시작하기 전에 가입한 Beta 계정은 무료 요금제에서도 로고와 브랜드 색을 계속 쓸 수 있어요.</p>

        <h2 className="mt-14 text-2xl font-bold">타 업체 가격 비교: 건수 요금제</h2>
        <p className="mt-2 text-soft">같은 전자서명 건수, 월 결제, VAT 포함</p>
        <Compare
          head="월 서명 건수"
          rows={COMPARE.map((c) => ({
            label: `${c.rivalSigns}건`,
            rival: c.rivalPrice,
            rivalNote: `사용자 ${c.rivalSeats}명`,
            ours: c.plan.price,
            oursNote: `${c.plan.name}, 사용자 1명`,
          }))}
        />

        <p className="mt-3 text-sm leading-relaxed text-soft">
          비교한 타 업체는 전자서명 서비스 한 곳이며, {CHECKED} 공개 요금표 기준이에요. 모든 업체보다 싸다는 뜻은 아니에요. 가격만 비교한 것으로 제공 기능(본인인증, 사용자 수, 서식 등)은 서로 달라요.
        </p>

            </>
          }
          term={
            <>
        <p className="mt-6 text-soft">견적과 전자서명 건수 제한이 없어요. 길게 결제할수록 저렴해요. VAT 포함</p>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          {TERMS.map((t) => {
            const was = TERM_MONTHLY * t.months;
            return (
              <li key={t.months} className={`group relative flex flex-col rounded-2xl p-6 transition hover:border-accent hover:shadow-xl motion-safe:hover:-translate-y-1 focus-within:border-accent ${t.months === 12 ? "border-2 border-accent bg-[linear-gradient(180deg,#eef3ff,#fff_60%)] shadow-lg" : "border border-line bg-raised"}`}>
                {t.months === 12 && <span className="absolute -top-3 left-6 rounded-full bg-accent-dark px-3 py-1 text-xs font-bold text-white">가장 저렴</span>}
                <h3 className="text-xl font-bold">{t.months}개월</h3>
                {t.price < was && (
                  <p className="mt-4 flex flex-wrap items-center gap-2">
                    <Was price={was} />
                    <Off percent={off(t.price, was)} />
                  </p>
                )}
                <p className={t.price < was ? "mt-1" : "mt-4"}>
                  <b className="text-3xl">{won(t.price)}</b>
                </p>
                <p className="mt-2 mb-6 text-soft">한 달에 약 {won(Math.floor(t.price / t.months))}</p>
                <Start main={t.months === 12} />
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-soft">
          취소선은 1개월 가격을 기간만큼 더한 금액이에요. 무제한이어도 도배를 막기 위해 스튜디오마다 1시간에 견적 30건, 하루에 첨부 파일 50개까지 받아요.
        </p>

        <h2 className="mt-14 text-2xl font-bold">타 업체 가격 비교: 기간 요금제</h2>
        <p className="mt-2 text-soft">전체 기간에 내는 금액, VAT 포함</p>
        <Compare
          head="기간"
          rows={TERM_COMPARE.map((c) => ({
            label: `${c.months}개월`,
            rival: c.rivalPrice,
            rivalNote: c.rivalNote,
            ours: TERMS.find((t) => t.months === c.months)!.price,
            oursNote: "무제한, 사용자 1명",
          }))}
        />
        <p className="mt-3 text-sm leading-relaxed text-soft">
          비교한 타 업체는 전자서명 서비스 한 곳이며, {CHECKED} 공개 요금표 기준이에요. 모든 업체보다 싸다는 뜻은 아니에요. 가격만 비교한 것으로 제공 기능(본인인증, 사용자 수, 서식 등)은 서로 달라요.
        </p>

            </>
          }
        />

        <h2 id="refund" className="mt-14 text-2xl font-bold">환불 규칙</h2>
        <p className="mt-2 text-soft">결제를 시작할 때 적용할 초안이에요. 법률 검토 전이라 바뀔 수 있어요.</p>
        <dl className="mt-5 space-y-5 rounded-2xl border border-line bg-raised p-6 leading-relaxed">
          <div>
            <dt className="font-bold">전액 환불</dt>
            <dd>결제한 날부터 7일 안에 신청하고, 그 결제로 견적이나 전자서명을 한 건도 쓰지 않았을 때</dd>
          </div>
          <div>
            <dt className="font-bold">건수 요금제 (매월 결제)</dt>
            <dd>언제든 해지할 수 있고 다음 달부터 결제하지 않아요. 이미 결제한 달은 기간이 끝날 때까지 쓸 수 있고, 남은 건수는 환불하거나 넘기지 않아요.</dd>
          </div>
          <div>
            <dt className="font-bold">기간 요금제 중도 해지</dt>
            <dd>
              낸 금액에서 쓴 날수만큼의 금액(낸 금액 ÷ 전체 날수 × 쓴 날수)을 빼고, 남은 금액의 10%를 위약금으로 뺀 뒤 돌려드려요. 자동으로 연장되지 않아요.
            </dd>
          </div>
          <div>
            <dt className="font-bold">서비스 문제</dt>
            <dd>저희 잘못으로 쓰지 못했거나 서비스를 끝낼 때는 위약금 없이 남은 날수만큼 돌려드려요.</dd>
          </div>
          <div>
            <dt className="font-bold">신청 방법</dt>
            <dd>
              {CONTACT_EMAIL}로 가입한 이메일과 함께 알려주세요. 확인한 날부터 3영업일 안에 결제한 수단으로 환불을 요청해요.
            </dd>
          </div>
        </dl>

        <Link href="/beta" className="mt-10 inline-flex min-h-11 items-center font-semibold text-accent-dark underline underline-offset-4">
          무료 Beta 알아보기
        </Link>
      </div>
    </main>
  );
}
