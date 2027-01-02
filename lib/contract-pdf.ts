import type { Content, TableCell } from "pdfmake/interfaces";
import { BLANK, type Contract } from "./contract";

// 계약서를 PDF 파일로 만들어요. 인쇄 창이 없는 휴대폰에서도 되고, 내용은 서버로 보내지 않아요.
// PDF 도구와 글꼴이 커서, 저장을 누를 때만 불러와요 (docs/decisions.md D47)

/**
 * 단어 중간에서 줄이 바뀌지 않게 띄어쓰기로 나눠 넣어요. 아주 긴 단어는 칸을 넘치지 않게 그냥 둬요.
 * noWrap끼리 붙어 있으면 pdfmake가 한 덩어리로 보고 줄을 바꾸지 않아서, 띄어쓰기는 꼭 따로 넣어요
 */
const words = (s: string) =>
  s.split("\n").flatMap((line, i) => [
    ...(i ? [{ text: "\n" }] : []),
    ...line
      .split(" ")
      .filter(Boolean)
      .flatMap((w, j) => [...(j ? [{ text: " " }] : []), { text: w, noWrap: w === BLANK || w.length <= 14 }]),
  ]);
const p = (s: string, more: object = {}): Content => ({ text: words(s), ...more });

const LINES = { hLineWidth: () => 0.5, vLineWidth: () => 0.5, hLineColor: () => "#bbbbbb", vLineColor: () => "#bbbbbb", paddingTop: () => 4, paddingBottom: () => 4, paddingLeft: () => 6, paddingRight: () => 6 };
const head = (s: string): TableCell => ({ text: s, fillColor: "#f4f4f4" });
const table = (rows: [string, string][], label: number): Content => ({
  table: { widths: [label, "*"], dontBreakRows: true, body: rows.map(([k, v]) => [head(k), p(v)] as TableCell[]) },
  layout: LINES,
});
const item = (mark: string, body: Content): Content => ({ columns: [{ width: 14, text: mark }, { width: "*", stack: [body] }], columnGap: 2, margin: [0, 2, 0, 0] });

function article(a: Contract["articles"][number], payments?: Contract["payments"]): Content[] {
  const filled = a.clauses.map((c) => ({ text: c.text.trim(), list: (c.list ?? []).map((l) => l.trim()).filter(Boolean) })).filter((c) => c.text || c.list.length);
  const clauses = filled.length ? filled : [{ text: BLANK, list: [] }];
  const body = clauses.map((c, i): Content => {
    const stack: Content[] = [];
    if (c.text) stack.push(p(c.text));
    c.list.forEach((l, j) => stack.push(item("가나다라마바사아자차카타파하"[j] ? `${"가나다라마바사아자차카타파하"[j]}.` : "-", p(l))));
    if (payments && i === 0)
      stack.push({
        margin: [0, 5, 0, 5],
        table: { widths: [50, 130, "*"], dontBreakRows: true, body: [["구분", "지급일", "지급금액"].map(head), ...payments.map((r) => [r.label, p(r.when), p(r.amount)] as TableCell[])] },
        layout: LINES,
      });
    return clauses.length > 1 ? item(`${i + 1}.`, { stack }) : { stack, margin: [0, 2, 0, 0] };
  });
  // 조항 이름만 쪽 끝에 남지 않게 첫 문장과 묶어요
  const title: Content = { text: `제${a.no}조 (${a.title.trim() || a.original.title})`, bold: true };
  return [{ stack: [title, body[0]], unbreakable: true, margin: [0, 12, 0, 0] }, ...body.slice(1)];
}

/** PDF 글꼴에 없어서 네모로 나오는 글자: 한자와 이모지 */
export const hasOddLetter = (c: Contract) => /[\u3400-\u9fff\uf900-\ufaff]|\p{Extended_Pictographic}/u.test(JSON.stringify([c.mine, c.theirs, c.summary, c.articles.map((a) => [a.title, a.clauses]), c.sign]));

export async function contractPdf(c: Contract): Promise<Blob> {
  const pdfMake = (await import("pdfmake/build/pdfmake")).default;
  const font = (weight: string) => `${location.origin}/fonts/Pretendard-${weight}.ttf`;
  pdfMake.addFonts({ Pretendard: { normal: font("Regular"), bold: font("Bold"), italics: font("Regular"), bolditalics: font("Bold") } });

  const heading = (s: string): Content => ({ text: s, bold: true, margin: [0, 16, 0, 6] });
  const party = (title: string, rows: [string, string][]) => ({ width: "*", stack: [{ text: title, bold: true, margin: [0, 0, 0, 3] }, table(rows, 76)] as Content[] });
  const e = c.signatures;
  const signer = (label: string, png?: string): Content => (png ? { stack: [p(label), { image: png, width: 120, margin: [0, 4, 0, 0] }] } : p(`${label} (인)`));
  const sign: Content = {
    unbreakable: true,
    stack: [
      { text: e?.date ?? "20[\u00a0\u00a0\u00a0\u00a0]년 [\u00a0\u00a0\u00a0\u00a0]월 [\u00a0\u00a0\u00a0\u00a0]일", alignment: "center", margin: [0, 20, 0, 18] },
      { columns: [signer(`도급인 ${c.sign.theirs}${e?.theirName ? ` (서명자 ${e.theirName})` : ""}`, e?.theirs), signer(`수급인 ${c.sign.mine}`, e?.mine)], columnGap: 16 },
      ...(e?.note ? [{ text: e.note, fontSize: 7.5, margin: [0, 10, 0, 0] } as Content] : []),
    ],
  };

  return pdfMake
    .createPdf({
      info: { title: "디자인 용역 표준도급계약서" },
      pageSize: "A4",
      pageMargins: [48, 48, 48, 52],
      defaultStyle: { font: "Pretendard", fontSize: 9.5, lineHeight: 1.35 },
      footer: (page: number, pages: number) => ({ text: `${page} / ${pages}`, alignment: "center", fontSize: 8, color: "#777777", margin: [0, 18, 0, 0] }),
      content: [
        { text: "디자인 용역 표준도급계약서", bold: true, fontSize: 16, alignment: "center" },
        heading("계약 당사자"),
        { columns: [party("도급인", c.theirs), party("수급인", c.mine)], columnGap: 12 },
        heading("계약 내용"),
        table(c.summary, 80),
        p("도급인과 수급인은 붙임의 계약문서에 의하여 위 디자인 용역에 대한 계약을 체결하고 신의에 따라 성실히 계약상의 의무를 이행할 것을 확약하며, 이 계약의 증거로서 계약서를 작성하여 당사자가 기명날인한 후 각각 1통씩 보관한다.", { margin: [0, 16, 0, 0] }),
        sign,
        { text: "", pageBreak: "after" },
        ...c.articles.flatMap((a) => article(a, a.key === "pay" ? c.payments : undefined)),
        { unbreakable: true, stack: [p("본 계약의 성립을 증명하기 위해 계약서 2부를 작성하여 각각 서명 후 1부씩 보관한다.", { margin: [0, 24, 0, 0] }), structuredClone(sign)] },
      ],
    })
    .getBlob();
}
