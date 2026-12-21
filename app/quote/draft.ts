import { PRICING_VERSION, type Answers } from "@/lib/pricing";
import { isStartDate } from "@/lib/schedule";
import { FLOW_SLUG } from "@/lib/studio";

// 쓰던 견적 자동저장. 고객의 브라우저에만 남고 서버로 보내지 않아요.
// 이름, 연락처, 의뢰서가 들어 있어서 오래 두지 않고, 견적이 저장되면 바로 지워요. (docs/decisions.md D28)
// 보관 기간을 바꾸면 처리방침(app/privacy/PrivacyContent.tsx)도 같이 고쳐요

// 디자이너마다 따로 저장해서 다른 디자이너의 화면에는 나오지 않아요
const keyOf = (slug: string) => (slug === FLOW_SLUG ? "flowstudio-quote-draft" : `quote-draft-${slug}`);
/** 보관 기간 (일) [가정] */
const KEEP_DAYS = 7;

export type ReadState = "none" | "reading" | "done" | "failed";
/** 의뢰서(RFP) 읽기. more는 추가 답변 읽기, filled는 AI가 채운 질문이에요 */
export type Rfp = { status: ReadState; more: ReadState; filled: string[] };
export const NO_RFP: Rfp = { status: "none", more: "none", filled: [] };

/** 입력칸에 쓰고 있지만 아직 보내지 않은 글 */
export type Typing = { id: string; text: string } | null;

type DraftData = {
  answers: Answers;
  rfp: Rfp;
  /** 요약에서 답해서 대화에는 보여주지 않는 질문 */
  quiet: string[];
  typing: Typing;
  /** 사진과 PDF는 저장하지 못해서, 있었는지만 기억해요 */
  hadPhotos: boolean;
};
export type Draft = DraftData & { at: number };

export function clearDraft(slug: string) {
  try {
    localStorage.removeItem(keyOf(slug));
  } catch {
    // 저장을 막아 둔 브라우저에서는 자동저장 없이 그대로 써요
  }
}

export function writeDraft(slug: string, data: DraftData) {
  try {
    localStorage.setItem(keyOf(slug), JSON.stringify({ ...data, at: Date.now() } satisfies Draft));
  } catch {
    // 위와 같아요
  }
}

/** 이어서 쓸 수 있는 내용. 오래됐거나 단가표가 바뀌었으면 지우고 null */
export function readDraft(slug: string): Draft | null {
  try {
    const raw = localStorage.getItem(keyOf(slug));
    if (!raw) return null;
    const d = JSON.parse(raw) as Draft;
    const fresh = Date.now() - d.at < KEEP_DAYS * 24 * 60 * 60 * 1000;
    if (fresh && d.answers.pricing_version === PRICING_VERSION && Array.isArray(d.rfp.filled) && Array.isArray(d.quiet)) return tidy(d);
  } catch {
    // 읽을 수 없는 내용은 아래에서 지워요
  }
  clearDraft(slug);
  return null;
}

function tidy(d: Draft): Draft {
  const { request_note, rfp_more, ...rest } = d.answers;
  let next = d;
  // AI가 읽는 도중에 나갔으면, 쓴 글을 입력칸에 다시 넣어서 한 번 더 보내게 해요
  if (d.rfp.status === "reading") next = { ...d, answers: rest, rfp: NO_RFP, typing: { id: "request_note", text: String(request_note ?? "") } };
  else if (d.rfp.more === "reading")
    next = { ...d, answers: { ...rest, request_note }, rfp: { ...d.rfp, more: "none" }, typing: { id: "rfp_more", text: String(rfp_more ?? "") } };
  // 그새 지난 시작일은 다시 물어요
  const date = next.answers.start_date;
  if (date && !isStartDate(String(date))) {
    const { start_date: _past, ...answers } = next.answers;
    void _past;
    next = { ...next, answers };
  }
  return next;
}
