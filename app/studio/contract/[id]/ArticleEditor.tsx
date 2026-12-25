import { EXTRA, baseOf, type Article, type Clause, type Edit } from "@/lib/contract";

const BOX = "block w-full resize-y rounded-lg border border-[#8a94a6] bg-white px-3 py-2 text-base leading-relaxed outline-none focus:border-[#1d4ed8] focus:ring-1 focus:ring-[#1d4ed8] field-sizing-content";
const LINK = "min-h-11 px-1 font-semibold underline-offset-4 hover:underline";

/** 조항 하나를 고치는 칸. 바꾸는 대로 저장되고, 원래 글과 같아지면 고친 표시가 사라져요 */
export default function ArticleEditor({ article: a, onChange, onRemove }: { article: Article; onChange: (edit: Edit | null) => void; onRemove: () => void }) {
  const save = (title: string, clauses: Clause[]) => {
    const same = a.key !== EXTRA && JSON.stringify({ title, clauses }) === baseOf(a);
    // 원래 글이 그사이 바뀌었으면, 확인하기 전까지 알림이 남도록 바뀌기 전 글을 그대로 둬요
    onChange(same ? null : { base: a.stale ? "" : baseOf(a), title, clauses });
  };
  const setClause = (i: number, next: Clause) => save(a.title, a.clauses.map((c, j) => (j === i ? next : c)));

  return (
    <div className="no-print my-2 space-y-4 rounded-xl bg-[#f4f6f8] p-3 sm:p-4">
      <label className="block">
        <span className="font-semibold">조항 이름</span>
        <input value={a.title} maxLength={60} onChange={(e) => save(e.target.value, a.clauses)} className={`${BOX} mt-1 min-h-11`} />
      </label>
      {a.clauses.map((c, i) => (
        <div key={i} className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold">{i + 1}번 문장</span>
            {a.clauses.length > 1 && (
              <button type="button" aria-label={`${i + 1}번 문장 삭제`} onClick={() => save(a.title, a.clauses.filter((_, j) => j !== i))} className={`${LINK} text-[#b42318]`}>
                삭제
              </button>
            )}
          </div>
          <textarea
            aria-label={`${i + 1}번 문장`}
            rows={3}
            maxLength={2000}
            value={c.text}
            placeholder="예: 촬영 비용은 도급인이 따로 부담한다."
            onChange={(e) => setClause(i, { ...c, text: e.target.value })}
            className={BOX}
          />
          {c.list && (
            <label className="block pl-4">
              <span>가, 나, 다 목록 (한 줄에 하나씩)</span>
              <textarea rows={3} maxLength={3000} value={c.list.join("\n")} onChange={(e) => setClause(i, { ...c, list: e.target.value.split("\n") })} className={`${BOX} mt-1`} />
            </label>
          )}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-x-4 border-t border-[#d5dae1] pt-2">
        <button type="button" onClick={() => save(a.title, [...a.clauses, { text: "" }])} className={`${LINK} text-[#1d4ed8]`}>
          + 문장 더하기
        </button>
        {a.edited && a.key !== EXTRA && (
          <button type="button" onClick={() => onChange(null)} className={LINK}>
            원래대로
          </button>
        )}
        {a.removable && (
          <button type="button" onClick={onRemove} className={`${LINK} text-[#b42318]`}>
            이 조항 빼기
          </button>
        )}
      </div>
    </div>
  );
}
