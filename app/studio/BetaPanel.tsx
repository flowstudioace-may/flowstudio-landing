import { BETA_QUOTES } from "@/lib/studio";
import { PROMO_LINKS, promoPath } from "@/lib/utm";
import CopyLink from "./CopyLink";

export type BetaRow = { slug: string; name: string; joined_at: string; starts: number; quotes: number; quotes_left: number | null };

const day = (at: string) => new Date(at).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric" });
const CARD = "rounded-2xl border border-line bg-raised p-5 sm:p-6";

/** 운영자(FLOW STUDIO)만 보는 Beta 링크와 현황 */
export default function BetaPanel({ studios }: { studios: BetaRow[] }) {
  return (
    <div className="space-y-4">
      <section className={CARD}>
        <h2 className="text-xl font-bold">디자이너에게 보낼 링크</h2>
        <p className="mt-1 text-soft">링크를 받은 사람은 누구나 가입할 수 있어요. 한 계정에 견적을 {BETA_QUOTES}건까지 받아요.</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <a href="/beta" target="_blank" className="inline-flex min-h-11 items-center font-semibold text-accent-dark underline underline-offset-4">
            /beta
          </a>
          <CopyLink path="/beta" label="링크 복사" />
        </div>
        <h3 className="mt-5 border-t border-line pt-5 font-bold">홍보할 곳마다 다른 링크</h3>
        <p className="mt-1 text-sm text-soft">같은 화면이 열리지만, 어디서 왔는지 가입과 견적에 함께 남아요. 올릴 곳에 맞는 링크를 복사해 주세요.</p>
        <ul className="mt-3 divide-y divide-line">
          {PROMO_LINKS.map((p) => (
            <li key={p.label} className="flex items-center justify-between gap-3 py-2">
              <span>{p.label}</span>
              <CopyLink path={promoPath(p)} label="링크 복사" />
            </li>
          ))}
        </ul>
      </section>

      <section className={CARD}>
        <h2 className="text-xl font-bold">가입한 디자이너 {studios.length}명</h2>
        <p className="mt-1 text-soft">견적 숫자만 보여요. 다른 디자이너의 고객 정보는 여기에 나오지 않아요.</p>
        {studios.length > 0 && (
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {studios.map((s) => (
              <li key={s.slug} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3">
                <div className="min-w-0">
                  <a href={`/s/${s.slug}`} target="_blank" className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline">
                    {s.name}
                  </a>
                  <p className="text-sm text-soft">
                    {day(s.joined_at)} 가입
                  </p>
                </div>
                <p className="tabular-nums">
                  시작 {s.starts}번 → 견적 <b>{s.quotes}건</b>
                  {s.quotes_left !== null && <span className="text-soft"> · {s.quotes_left}건 남음</span>}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
