// 디자인 용역 계약서 (docs/decisions.md D41). FLOW STUDIO가 쓰던 디자인 용역 표준도급계약서 양식을 바탕으로 해요.
// 조항을 켜고 끄면 조 번호가 저절로 다시 매겨져요. 글 안의 {bond} 같은 표시는 그 조항의 번호로 바뀌어요.

export type OptionId = "ip" | "source" | "portfolio" | "damages" | "bond" | "late" | "nda" | "stop";
export type Options = Record<OptionId, boolean>;

/** 이 금액(VAT 포함)부터 보증보험 조항을 저절로 켜요 [가정] */
export const BOND_FROM = 10_000_000;

/** 양식의 출처와 한계. 계약서 화면과 /beta가 같은 글을 써요. 출처는 원문과 문장을 대조해서 확인했어요 (docs/decisions.md D41) */
export const CONTRACT_NOTICE =
  "계약서 양식은 과학기술정보통신부가 배포한 「SW종사자(용역) 표준도급계약서」를 참고해 디자인 작업에 맞게 고쳤어요. 변호사의 검토를 받은 양식은 아니니, 서명하기 전에 한 번 더 꼼꼼히 확인해 주세요.";

export const OPTIONS: { id: OptionId; label: string; on: string; off: string }[] = [
  { id: "ip", label: "지식재산권 넘기기", on: "잔금을 모두 받으면 저작재산권을 고객에게 넘겨요.", off: "권리는 내가 갖고, 고객은 자기 사업에만 쓸 수 있어요." },
  { id: "source", label: "원본 파일 주기", on: "잔금을 받은 뒤 편집할 수 있는 원본 파일을 드려요.", off: "완성 파일만 드려요. 원본 파일은 따로 협의해요." },
  { id: "portfolio", label: "포트폴리오에 올리기", on: "고객이 공개한 뒤에 내 포트폴리오에 올릴 수 있어요.", off: "고객이 서면으로 동의해야 올릴 수 있어요." },
  { id: "damages", label: "손해배상 한도", on: "배상 금액을 계약 금액까지로 정해요. 고의나 큰 잘못이면 2배까지예요.", off: "한도를 정하지 않아요. 배상 금액은 법에 따라 정해져요." },
  { id: "bond", label: "보증보험", on: "고객이 요구하면 계약 금액의 10% 안에서 보증해요. 보험료는 반씩 내요.", off: "계약이행보증 조항을 넣지 않아요." },
  { id: "late", label: "지연이자와 지체상금", on: "입금이 늦으면 하루 0.25%, 납품이 늦으면 하루 0.3%예요.", off: "늦었을 때 붙는 금액을 정하지 않아요." },
  { id: "nda", label: "비밀 지키기", on: "일하며 알게 된 영업비밀을 끝난 뒤 1년까지 지켜요.", off: "비밀준수 조항을 넣지 않아요." },
  { id: "stop", label: "중간에 멈췄을 때 정산", on: "진행한 만큼에 초기 작업 20%를 더해서 정산해요.", off: "정산 계산식을 정하지 않아요." },
];

/** 견적에서 가져온 처음 값 */
export type ContractSeed = {
  quoteId: string;
  /** "2026년 12월 21일" */
  quotedAt: string;
  /** VAT 포함 총액. 금액이 없는 견적이면 0 */
  total: number;
  days: number;
  start: string;
  project: string;
  scope: string;
  client: string;
  clientContact: string;
  studio: string;
  designer: string;
  email: string;
  upfront: number;
  revisions: number;
  afterDays: number;
  source: boolean;
};

export const FIELDS = [
  "myCompany", "myName", "myBiz", "myAddress", "myAddressMore", "myContact", "bank", "accountNo", "accountFree", "holder",
  "company", "name", "biz", "address", "addressMore", "contact",
  "project", "total", "upfront", "start", "end", "scope", "revisions", "afterDays",
] as const;
export type FieldId = (typeof FIELDS)[number];
export type Fields = Record<FieldId, string>;

/** 입금 계좌의 은행. 목록에 없으면 "직접 입력"으로 적어요 */
export const BANKS = ["KB국민은행", "신한은행", "우리은행", "하나은행", "NH농협은행", "IBK기업은행", "카카오뱅크", "토스뱅크", "케이뱅크", "SC제일은행", "한국씨티은행", "KDB산업은행", "수협은행", "iM뱅크", "BNK부산은행", "BNK경남은행", "광주은행", "전북은행", "제주은행", "새마을금고", "신협", "우체국", "저축은행"];

/**
 * 은행별 계좌번호 칸 나누기 (가정: 널리 쓰는 형식이에요. 상품이나 개설 시기에 따라 다를 수 있어서 화면에서 "다른 형식"으로 바꿀 수 있어요).
 * 여기에 없는 은행은 한 칸에 적어요
 */
export const ACCOUNT_FORMATS: Record<string, number[]> = {
  KB국민은행: [6, 2, 6], 신한은행: [3, 3, 6], 우리은행: [4, 3, 6], 하나은행: [3, 6, 5], NH농협은행: [3, 4, 4, 2], IBK기업은행: [3, 6, 2, 3],
  카카오뱅크: [4, 2, 7], 토스뱅크: [4, 4, 4], 케이뱅크: [3, 3, 6], SC제일은행: [3, 2, 6], 새마을금고: [4, 2, 6, 1], 우체국: [6, 2, 6],
};
/** 고른 은행의 자릿수와 맞지 않으면 알려줘요 */
export function accountError(f: Pick<Fields, "bank" | "accountNo" | "accountFree">) {
  const format = f.accountFree ? undefined : ACCOUNT_FORMATS[f.bank];
  const count = f.accountNo.replace(/\D/g, "").length;
  if (!format || !count) return "";
  const total = format.reduce((a, b) => a + b, 0);
  return count === total ? "" : `${f.bank} 계좌는 숫자 ${total}자리예요. 지금 ${count}자리예요.`;
}

/** 숫자만 남기고 하이픈을 넣어요. 1234567890 → 123-45-67890 */
export const formatBiz = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 10);
  return [d.slice(0, 3), d.slice(3, 5), d.slice(5)].filter(Boolean).join("-");
};
/** 사업자등록번호의 마지막 숫자는 앞 아홉 자리로 정해져요. 잘못 친 번호를 걸러내요 */
export function bizError(v: string) {
  const d = v.replace(/\D/g, "");
  if (!d) return "";
  if (d.length < 10) return `숫자 ${10 - d.length}개를 더 적어 주세요.`;
  const n = [...d].map(Number);
  const sum = [1, 3, 7, 1, 3, 7, 1, 3, 5].reduce((s, k, i) => s + k * n[i], 0) + Math.floor((n[8] * 5) / 10);
  return (10 - (sum % 10)) % 10 === n[9] ? "" : "없는 번호예요. 사업자등록증을 보고 다시 확인해 주세요.";
}
/** 금액에 쉼표를 넣어요 */
export const formatTotal = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 12);
  return d ? Number(d).toLocaleString("ko-KR") : "";
};
/** 한 칸에 적던 예전 계좌를 은행과 번호로 나눠요 */
export function splitAccount(old: unknown): Partial<Fields> {
  if (typeof old !== "string" || !old.trim()) return {};
  const accountNo = old.match(/\d[\d-]{7,}/)?.[0] ?? "";
  const short = (b: string) => b.replace(/^[A-Z]+|은행$/g, "");
  return { accountNo, bank: BANKS.find((b) => old.includes(short(b) || b)) ?? "" };
}

/** 다음 계약서에도 그대로 쓰는 내 정보 */
export const MY_FIELDS: FieldId[] = ["myCompany", "myName", "myBiz", "myAddress", "myAddressMore", "myContact", "bank", "accountNo", "accountFree", "holder"];

export const seedFields = (s: ContractSeed): Fields => ({
  myCompany: s.studio,
  myName: s.designer,
  myBiz: "",
  myAddress: "",
  myAddressMore: "",
  myContact: s.email,
  bank: "",
  accountNo: "",
  accountFree: "",
  holder: "",
  company: s.client,
  name: "",
  biz: "",
  address: "",
  addressMore: "",
  contact: s.clientContact,
  project: s.project,
  total: s.total ? s.total.toLocaleString("ko-KR") : "",
  upfront: String(s.upfront),
  start: s.start,
  end: "",
  scope: s.scope,
  revisions: String(s.revisions),
  afterDays: String(s.afterDays),
});

/** 보증보험은 null이면 금액에 따라 저절로 켜지고 꺼져요 */
export type Choices = Omit<Options, "bond"> & { bond: boolean | null };
export const seedChoices = (s: ContractSeed): Choices => ({
  ip: true, source: s.source, portfolio: true, damages: true, bond: null, late: true, nda: true, stop: true,
});

/** 손으로 적을 자리. 보통 띄어쓰기는 화면에서 하나로 합쳐져서 \u00a0을 써요 */
const gap = (n: number) => `[${"\u00a0".repeat(n)}]`;
export const BLANK = gap(24);
const join = (...parts: string[]) => parts.map((p) => p.trim()).filter(Boolean).join(" ");
const orBlank = (v: string) => v.trim() || BLANK;
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
/** "3,960,000원" → 3960000. 숫자가 아니면 0 */
export const toWon = (v: string) => {
  const n = Number(v.replace(/[,\s원]/g, ""));
  return Number.isSafeInteger(n) && n > 0 ? n : 0;
};
const toInt = (v: string, max: number) => (/^\d{1,3}$/.test(v.trim()) ? Math.min(Number(v), max) : 0);
const date = (v: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  return m ? `${m[1]}년 ${Number(m[2])}월 ${Number(m[3])}일` : `${gap(8)}년 ${gap(5)}월 ${gap(5)}일`;
};

export const resolveOptions = (c: Choices, f: Fields): Options => ({ ...c, bond: c.bond ?? toWon(f.total) >= BOND_FROM });

/** 항 하나. list는 그 아래에 붙는 목록 */
export type Clause = { text: string; list?: string[] };
export type Article = {
  key: string;
  no: number;
  title: string;
  clauses: Clause[];
  /** 고치기 전 글. 위에서 적은 내용이나 켠 조항에 따라 달라져요 */
  original: { title: string; clauses: Clause[] };
  edited: boolean;
  /** 고친 뒤에 원래 글이 달라졌는지. 고친 글에 예전 금액이나 조 번호가 남았을 수 있어요 */
  stale: boolean;
  /** 다른 조항이 가리키지 않아서 통째로 뺄 수 있는지 */
  removable: boolean;
};

/** 디자이너가 직접 고친 조항. base는 고칠 때의 원래 글이에요 */
export type Edit = { base: string; title: string; clauses: Clause[]; removed?: boolean };
export type Edits = Record<string, Edit>;
/** 맨 끝에 덧붙이는 특약의 이름표 */
export const EXTRA = "extra";
export const EXTRA_TITLE = "특약사항";
export const baseOf = (a: Pick<Article, "original">) => JSON.stringify(a.original);

/** 저장해 둔 값이 깨졌거나 옛 모양이면 그 조항만 버려요 */
export function readEdits(from: unknown): Edits {
  if (!from || typeof from !== "object") return {};
  const text = (v: unknown): v is string => typeof v === "string";
  return Object.fromEntries(
    Object.entries(from as Record<string, Partial<Edit> | null>).flatMap(([key, e]) => {
      if (!e || !text(e.base) || !text(e.title) || !Array.isArray(e.clauses)) return [];
      const clauses = e.clauses.filter((c) => c && text(c.text) && (c.list === undefined || (Array.isArray(c.list) && c.list.every(text))));
      return clauses.length ? [[key, { base: e.base, title: e.title, clauses, removed: e.removed === true }]] : [];
    }),
  );
}
export type Contract = {
  /** 전자서명한 계약서에만 있어요. theirs: 고객 서명(PNG), date: 서명한 날 */
  signatures?: { mine: string; theirs?: string; theirName?: string; date?: string; note?: string };
  mine: [string, string][];
  theirs: [string, string][];
  summary: [string, string][];
  payments: { label: string; when: string; amount: string }[];
  articles: Article[];
  /** 디자이너가 뺀 조항 */
  removed: { key: string; title: string }[];
  sign: { mine: string; theirs: string };
};

type Draft = { key: string; title: string; clauses: (Clause | string | false)[]; when?: boolean };

export function buildContract(f: Fields, o: Options, seed: Pick<ContractSeed, "quotedAt" | "days">, edits: Edits = {}): Contract {
  const total = toWon(f.total);
  const supply = Math.round(total / 1.1);
  const upfront = toInt(f.upfront, 100);
  const first = Math.round((total * upfront) / 100);
  const revisions = toInt(f.revisions, 99);
  const after = toInt(f.afterDays, 365);
  const amount = total ? `${won(supply)}(부가세 별도) / ${won(total)}(부가세 포함)` : BLANK;
  const scope = f.scope.split("\n").map((l) => l.replace(/^[\s\-·•]+/, "").trim()).filter(Boolean);

  const payments = [
    { label: "선금", when: "계약 체결 후 3일 이내", rate: upfront, sum: first },
    { label: "잔금", when: "검수 완료 후 5일 이내", rate: 100 - upfront, sum: total - first },
  ]
    .filter((p) => p.rate > 0)
    .map((p) => ({ label: p.label, when: p.when, amount: `${total ? won(p.sum) : BLANK} (${p.rate}%, 부가세 포함)` }));

  const drafts: Draft[] = [
    {
      key: "basic",
      title: "기본원칙",
      clauses: [
        "본 계약의 당사자는 동등한 지위에서, 자유로운 의사에 따라 본 계약을 체결하며, 상호 신의 성실의 원칙에 따라 본 계약을 성실히 이행한다.",
        "본 계약의 당사자는 계약상 권리와 의무를 이행함에 있어 본 계약에 명시된 경우를 제외하고는 상대방을 대리하거나 상대방의 의무를 부담하지 않는다.",
      ],
    },
    {
      key: "terms",
      title: "용어의 정의",
      clauses: [
        "본 계약의 '도급'이라 함은 계약의 명칭에 상관없이 브랜딩, 홈페이지 디자인 등 디자인 결과물의 제작 업무를 완성하면, 그 결과의 대가로 보수를 지급할 것을 내용으로 하는 계약을 말한다.",
        {
          text: "본 계약의 '도급인'이라 함은 명칭과 상관없이 전 1호의 업무를 '수급인'에게 위탁하는 다음 각 호의 자를 말한다.",
          list: ["본인의 사업과 관련하여 디자인 제작 업무를 위탁하는 자", "위의 자로부터 적법하게 업무의 하도급(또는 재하도급) 권한을 위임 받은 자"],
        },
        "본 계약의 '수급인'이라 함은 프리랜서, 용역 등 명칭과 상관없이 전 2호의 '도급인'으로부터 업무를 위탁 받아, 위탁 업무를 업으로서 독립적으로 수행하는 자를 말한다.",
        "본 계약의 '부속서류'는 본 계약 체결 전 양 당사자가 합의하여 작성한 견적서, 과업지시서, 산출내역서 등의 서류와 본 계약과 별도로 작성한 특약을 말한다.",
      ],
    },
    {
      key: "formation",
      title: "계약의 성립",
      clauses: [
        "본 계약은 도급인 또는 수급인이 계약의 내용을 서면으로 작성하여 상대방에게 제시하고, 상대방은 이에 서명함으로써 성립한다.",
        "본 계약을 체결하기 위하여 양 당사자가 합의하여 작성한 부속서류가 있는 경우 본 계약의 일부로 효력을 갖는다.",
        "본 계약의 체결 전 작성한 부속서류의 내용이 본 계약의 내용과 다른 경우 최후에 합의된 계약 또는 부속서류가 효력이 있는 것으로 한다. 본 계약 등의 내용이 변경된 경우에도 또한 같다.",
        "양 당사자는 본 계약 외에 특약 등으로 세부사항을 추가 약정할 수 있다. 다만, 특약 등이 「하도급거래 공정화에 관한 법률」, 「독점규제 및 공정거래에 관한 법률」, 「소프트웨어 진흥법」에 위반되는 내용인 경우 무효로 한다.",
      ],
    },
    {
      key: "scope",
      title: "업무의 범위",
      clauses: [
        `도급인은 수급인에게 계약 내용에 명시된 업무를 위탁하며, 세부 범위와 금액은 수급인의 견적서(${seed.quotedAt})를 바탕으로 하되 본 계약에 적은 내용을 우선한다.`,
        "업무의 범위와 내용 등에 대해서 도급인은 구체적이고 상세히 명시하여야 하며, 명시되지 않은 사항에 대해 도급인은 업무 수행을 요구할 수 없다.",
        "도급인이 계약체결 이후에 업무범위 및 내용의 일부 또는 전체를 확정해야 하는 합리적인 사유가 있는 경우에는 수급인과 합의하여 업무를 구체적으로 확정한다.",
        "본 계약 또는 부속서류에서 정한 업무와 관련된 사항에 대하여 당사자 간 서면 합의에 따라 변경할 수 있다. 다만, 도급인은 수급인이 업무의 변경에 합의하도록 부당한 행위를 하여서는 아니 된다.",
        "도급인의 요청으로 업무 범위가 변경될 경우, 수급인은 추가 비용과 기간에 대한 검토의견을 제시할 수 있으며, 양 당사자의 합의 하에 계약 내용을 변경할 수 있다.",
      ],
    },
    {
      key: "period",
      title: "계약기간",
      clauses: [
        "본 계약은 계약 내용에 명시된 계약 기간을 따르나, 업무 진척 상황에 따라 양 당사자의 합의로 업무 종료일을 연장할 수 있다.",
        "수급인의 귀책사유 없이 도급인의 사정으로 업무 착수일이 지연된 경우 양 당사자 간 합의에 따라 본 계약기간을 별도의 서면으로 새롭게 정하고, 도급인은 수급인에게 발생한 추가비용을 보상하여야 한다.",
        "본 계약의 계약기간을 변경하거나 기타 부득이한 사정으로 계약기간을 연장할 필요성이 있는 경우 양 당사자는 별도의 서면으로 합의하여 기간을 변경할 수 있다.",
      ],
    },
    {
      key: "pay",
      title: "보수",
      clauses: [
        `도급인은 수급인에 대하여 본 건 업무의 보수로써 총 금액 ${total ? `${won(total)}(부가세 포함)` : BLANK}을 다음과 같이 지급하되, 수급인이 지정한 금융기관 계좌에 지급한다.`,
        o.late && "도급인이 정당한 사유 없이 지급기한을 초과한 경우, 초과 기간에 대해 매 지체일수마다 지급액의 0.25%를 지연이자로 가산하여 지급한다.",
        o.late && "수급인의 귀책사유로 납기가 지체된 경우, 지체일수 당 계약금액의 0.3%를 지체상금으로 공제할 수 있다. 단, 지체상금 총액은 계약금액의 5%를 초과할 수 없다.",
        {
          text: "다음 각 호의 사유로 인한 납기 지연은 수급인의 지체일수에 산입하지 않는다.",
          list: [
            "천재지변 등 불가항력적 사유",
            "자료 전달 또는 의견 회신 지연 등 도급인의 책임으로 인한 작업 중단 또는 지연",
            "수급인의 귀책사유 없는 제3자의 행위로 인한 지연",
            "기타 수급인의 책임으로 볼 수 없는 사유",
          ],
        },
      ],
    },
    {
      key: "bond",
      title: "보증",
      when: o.bond,
      clauses: [
        "도급인이 계약이행보증을 요구할 경우, 보증금액은 계약금액의 10%를 초과할 수 없다.",
        "보증보험 가입 비용은 도급인과 수급인이 각각 50%씩 부담한다.",
        "도급인은 검수 완료 후 14일 이내에 보증금을 반환해야 한다.",
        "보증금은 현금 외에 보증보험증권으로 대체할 수 있다.",
        "계약 해지 시 기성고 검사 완료 후 해당하는 보증금을 반환한다.",
      ],
    },
    {
      key: "insurance",
      title: "사회보험의 가입 등",
      clauses: [
        "수급인은 사회보험법령에 따라 지역가입자 또는 수급인 명의의 사업장 소속 직장 가입자로 사회보험을 가입한다.",
        "수급인은 사회보험법령에 따른 사회보험료 납부의무를 성실히 이행한다.",
      ],
    },
    {
      key: "clientDuty",
      title: "도급인의 권리와 의무",
      clauses: [
        "도급인은 수급인의 업무의 수행에 대하여 지휘, 감독할 수 없으며, 수급인의 업무의 수행이나 사업운영에 관한 일체의 사항을 존중하여야 한다.",
        "도급인은 수급인에게 위탁업무 진행사항에 대한 보고 및 협의를 요청할 수 있다. 수급인은 위탁 업무 수행의 온전한 완성을 위한 범위 내에서 보고 및 협의에 응하여야 한다.",
      ],
    },
    {
      key: "designerDuty",
      title: "수급인의 권리와 의무",
      clauses: [
        "수급인은 업무를 수행함에 있어 도급인에게 손해를 끼치거나, 사업장의 질서를 문란하게 하여서는 아니 된다.",
        "수급인은 도급인으로부터 도급받은 업무의 수행을 위하여 수급인의 책임 하에 소속 근로자를 채용할 수 있으며, 근로자를 채용한 경우 근로기준법, 사회보험법 등 노동관계법령에 따른 사용자의 의무를 모두 이행하여야 한다.",
        "전 2항에 따라 근로자를 채용한 경우, 도급인이 본 계약에 따른 보수를 수급인에게 모두 지급하였다면 수급인 소속 근로자에게 도급인이 지급하여야 할 임금에 대한 연대책임을 부담하지 않는다.",
        "발주자가 도급인에 대하여 업무의 완성 전에 중간점검을 요구하는 경우 수급인도 이에 협조하여야 한다. 다만, 중간점검이 본 계약의 이행에 상당한 지장을 주는 경우에는 그러하지 아니하다.",
      ],
    },
    {
      key: "inspect",
      title: "납품 및 검수",
      clauses: [
        "수급인은 납품 예정일까지 계약목적물을 도급인에게 납품하고, 도급인은 수령 즉시 수령확인서를 발급한다.",
        "도급인은 납품일로부터 5영업일 이내에 검수를 완료해야 한다. 이 기간 내 검수결과를 통보하지 않은 경우 검수에 합격한 것으로 본다.",
        { text: "검수 기준은 다음과 같다.", list: ["계약서에 명시된 산출물의 완성도", "최초 요구사항 명세서와의 부합성", "디자인 시스템의 일관성"] },
        "검수 결과가 불합격인 경우 도급인은 구체적인 불합격 사유와 보완 요구사항을 서면으로 통보해야 하며, 요구사항이 최초 계약 범위를 벗어나는 경우 추가 비용이 발생할 수 있다.",
        "도급인의 귀책사유로 검수가 지연될 경우, 지연일수에 따른 보관비용을 도급인이 부담한다.",
      ],
    },
    {
      key: "change",
      title: "요구사항 변경",
      clauses: [
        "도급인이 요구사항을 변경하고자 할 경우, 서면으로 변경 요청서를 제출해야 한다.",
        {
          text: "요구사항 변경으로 인한 추가비용 및 기간 연장은 다음 기준에 따라 산정한다.",
          list: ["투입인력 증가분: 서면으로 추가 협의", "작업기간 연장: 서면으로 추가 협의", "자원 추가 투입: 실비 정산"],
        },
        "변경된 요구사항의 작업착수 전에 비용 및 기간에 대한 쌍방 합의가 선행되어야 한다.",
      ],
    },
    {
      key: "place",
      title: "장소",
      clauses: [
        "위탁업무의 수행 장소는 수급인의 결정에 의한다.",
        "제1항에도 불구하고 업무 수행에 필요한 경우 도급인과 수급인은 업무 장소를 협의하여 정할 수 있다.",
      ],
    },
    {
      key: "tools",
      title: "비품 등의 대여",
      clauses: [
        "업무 수행에 소요되는 기본 소프트웨어, 하드웨어, 기타 부속 장비·비품 등은 원칙적으로 수급인의 비용으로 처리한다.",
        "도급인은 수급인에게 업무 수행을 위해 필요한 경우 비품 등을 무상으로 제공하거나 유상으로 매도 또는 임대할 수 있다.",
        "제2항에 따라 도급인이 수급인에게 비품 등을 매도 또는 임대할 경우 그 가격, 임대료, 보관, 반환, 소유권 등에 관한 사항은 상호 협의로 정한다.",
      ],
    },
    {
      key: "sub",
      title: "재하도급",
      clauses: [
        "수급인은 업무 수행의 효율성을 위해 도급인에게 사전 통지 후 본 계약의 업무 일부를 제3자에게 재하도급 할 수 있다. 단, 전체 업무의 50%를 초과하여 재하도급 할 경우에는 도급인의 서면 승인을 받아야 한다.",
        "재하도급 시 계약의 이행 책임은 수급인에게 있다.",
        "디자인 작업의 특성상 프리랜서 등 외주 인력 활용은 재하도급에 해당하지 않는다.",
      ],
    },
    {
      key: "deliver",
      title: "납품",
      clauses: [
        `수급인은 도급인에게 ${date(f.end)}까지 전자적 방법에 의한 전송 또는 디지털 저장매체를 통한 제공으로 계약목적물을 납품한다.${upfront > 0 ? " 선금이 착수일보다 늦게 입금되면 입금일을 착수일로 하고, 납품일도 그만큼 늦춘다." : ""}`,
        "제1항의 납기일 전에 수급인과 도급인은 서면에 의한 협의로 납기조정이 가능하고, 수급인은 납기조정이 불가항력 사유로 인한 것일 경우 납기지연과 관련한 일체의 법률상 책임에서 면제된다.",
        { text: "납품 예정인 계약목적물은 다음과 같다.", list: scope.length ? scope : [BLANK] },
        o.source
          ? "검수는 검수용 파일로 진행하고, 편집할 수 있는 최종 원본 파일은 잔금 지급이 완료된 후 전달한다."
          : "수급인은 완성 파일을 납품한다. 편집할 수 있는 작업 원본 파일은 계약목적물에 포함하지 않으며, 도급인이 원본 파일을 원하는 경우 비용을 포함하여 별도로 협의한다.",
        revisions > 0
          ? `디자인 수정은 ${revisions}회까지 계약금액에 포함한다. 이를 넘는 수정과 산출물 추가는 별도 비용을 청구한다.`
          : "디자인 방향을 확정한 뒤 작업 기간 안에는 디자인 수정 횟수를 제한하지 않는다. 산출물 추가는 별도 비용을 청구한다.",
        after > 0 && `수급인은 납품 후 ${after}일까지 디자인 수정 요청에 응한다. 그 뒤의 추가 수정은 별도 비용을 청구하며, 하자는 {defect}에 따라 보장한다.`,
        "도급인의 요청으로 디자인 방향이 전면 수정되는 경우, 신규 작업으로 간주하여 추가 계약을 체결한다.",
      ],
    },
    {
      key: "warranty",
      title: "책임과 보증",
      clauses: [
        "수급인은 본 계약에 따른 용역을 수행함에 있어 관계법령을 준수하고 신의성실의 원칙에 따라 최선을 다하여야 한다.",
        "수급인은 도급인에게 제공하는 용역의 완전성, 정확성, 무결성을 보증한다.",
        `수급인은 본 계약의 이행과정에서 도급인 또는 제3자에게 손해를 끼친 경우 그 손해를 배상할 책임이 있다. 다만, 수급인의 책임 없는 사유로 인한 경우에는 그러하지 아니하다.${o.damages ? " 도급인에 대한 배상의 범위와 한도는 {damages}에 따른다." : ""}`,
      ],
    },
    {
      key: "defect",
      title: "하자담보",
      clauses: [
        "하자담보 책임기간은 검수완료일로부터 3개월로 한다.",
        { text: "하자담보 책임범위는 다음과 같다.", list: ["산출물 명세서와의 중대한 불일치", "핸드오프 작업물의 기술적 오류"] },
        {
          text: "다음 각 호의 사항은 하자담보 책임에서 제외된다.",
          list: [
            "도급인의 귀책사유로 인한 오류",
            "도급인이 임의로 수정한 부분",
            "도급인의 주관적 취향 변경",
            "프로젝트 완료 후 트렌드 변화로 인한 디자인 수정 요청",
            "최초 요구사항에 없었던 기능이나 디자인 요소 추가 요청",
          ],
        },
        "하자보수에 소요되는 비용은 수급인의 귀책여부에 따라 부담한다.",
      ],
    },
    {
      key: "ip",
      title: o.ip ? "지식재산권의 양도" : "지식재산권의 귀속과 이용허락",
      clauses: [
        ...(o.ip
          ? [
              {
                text: "본 계약에 따라 수급인이 제작하여 도급인에게 인도한 최종 결과물에 대한 저작재산권 전부(2차적저작물작성권을 포함한다)와 그 밖의 지식재산권은 도급인이 보수를 모두 지급한 시점에 도급인에게 양도된다. 도급인은 이를 상표 출원, 변형, 다른 매체 적용 등에 기간과 지역의 제한 없이 사용할 수 있다. 단, 다음 각 호는 양도 대상에서 제외한다.",
                list: [
                  "도급인이 제공한 자료나 저작물 (도급인에게 귀속)",
                  "수급인이 기존에 보유한 템플릿, 그래픽 소스 및 작업 방식",
                  "서체, 스톡 이미지 등 제3자로부터 라이선스를 받은 소스",
                ],
              },
              "보수가 모두 지급되지 아니한 결과물에 대한 지식재산권은 수급인에게 유보되며, 도급인은 이를 사용할 수 없다.",
              "수급인은 제1항에 따라 양도한 최종 결과물에 관하여 도급인과 도급인이 허락한 자에게 저작인격권을 행사하지 아니한다.",
              "상표, 디자인 등 지식재산권의 출원인 또는 신청인은 도급인으로 하고 그 비용은 도급인이 부담한다. 창작자는 수급인 또는 수급인이 지정하는 자로 한다.",
            ]
          : [
              "본 계약에 따라 수급인이 제작한 최종 결과물에 대한 저작재산권과 그 밖의 지식재산권은 수급인에게 있다. 다만, 도급인이 제공한 자료나 저작물에 대한 권리는 도급인에게 있다.",
              "수급인은 도급인이 보수를 모두 지급한 시점부터 도급인이 자신의 사업을 위하여 최종 결과물을 기간과 지역의 제한 없이 이용하는 것을 허락한다. 보수를 모두 지급하기 전에는 이용할 수 없다.",
              "도급인은 수급인의 서면 동의 없이 최종 결과물을 제3자에게 양도하거나 이용하게 할 수 없으며, 변형하거나 상표, 디자인 등으로 출원할 수 없다.",
            ]),
        "도급인이 선택하지 아니한 시안, 스케치 등 중간 결과물에 대한 권리는 수급인에게 있다. 도급인이 이를 사용하고자 할 때에는 비용을 포함하여 별도로 협의한다.",
        "수급인은 본 계약 수행 과정에서 제3자의 지식재산권을 침해하지 않았음을 보증한다.",
        o.portfolio
          ? "도급인은 수급인이 최종 결과물을 포트폴리오와 실적 증명 목적으로 게시하는 것을 허락한다. 다만, 도급인이 결과물을 외부에 공표하기 전에는 사전에 도급인의 동의를 받는다."
          : "수급인은 도급인의 서면 동의 없이 최종 결과물을 포트폴리오나 실적 증명 목적으로 게시하지 아니한다.",
      ],
    },
    {
      key: "infringe",
      title: "지식재산권 침해의 책임",
      clauses: [
        `본 계약의 결과물이 제3자의 지식재산권을 침해하였거나 법률적인 분쟁 등으로 인하여 도급인이 그 성과물을 사용할 수 없는 경우 수급인은 이에 대한 책임을 지고 수급인의 비용으로 수정, 보완 또는 재작업을 수행하여야 한다. 또한 도급인에게 손해가 발생하는 경우 그 손해를 배상해야 한다.${o.damages ? " 이 경우에도 {damages}의 한도를 적용한다." : ""}`,
        {
          text: "결과물 또는 그 제작 방법이 제3자의 지식재산권을 침해한 경우 수급인은 다음과 같은 책임을 진다.",
          list: [
            "제3자의 지식재산권을 취득하거나 그 사용권을 확보하여, 도급인이 해당 결과물을 사용할 수 있도록 해야 한다.",
            "제3자로부터 지식재산권 침해 분쟁이 발생한 경우, 수급인은 자신의 책임과 비용으로 이를 해결하고 도급인을 면책시켜야 한다.",
          ],
        },
        "본 조의 침해 책임은 도급인이 제공한 문구, 이미지 등 자료로 인한 침해에는 적용하지 아니한다.",
      ],
    },
    {
      key: "damages",
      title: "손해배상",
      when: o.damages,
      clauses: [
        "수급인이 업무 수행과정에서 도급인의 소프트웨어, 전산시스템 등에 멸실, 훼손 등을 가하여 고의 또는 중대한 과실로 손해를 발생시킨 경우 그 손해를 배상하여야 한다. 수급인의 소속 근로자가 고의 또는 중대한 과실로 손해를 발생시킨 경우에도 수급인이 그 손해를 배상하여야 한다.",
        {
          text: "도급인과 수급인은 본 계약의 위반으로 인하여 상대방에게 손해를 입힌 경우 그 손해를 배상하여야 하며, 손해배상의 범위는 다음과 같다.",
          list: [
            "통상손해: 계약 위반으로 인해 일반적으로 발생할 것으로 예상되는 손해",
            "특별손해: 계약 체결 시 예견하였거나 예견할 수 있었던 특별한 사정으로 인한 손해",
          ],
        },
        {
          text: "제1항 및 제2항의 손해배상 책임한도는 다음과 같다.",
          list: [
            "고의 또는 중대한 과실이 없는 일반적인 계약 위반의 경우: 본 계약상 총 계약금액을 한도로 함",
            "고의 또는 중대한 과실이 있는 경우: 총 계약금액의 2배를 한도로 함",
          ],
        },
        {
          text: "다음 각 호의 사유로 인한 손해는 배상책임에서 제외된다.",
          list: [
            "천재지변, 전쟁, 폭동 등 불가항력적 사유로 인한 손해",
            "도급인의 귀책사유로 인한 손해",
            "디자인 산출물에 대한 제3자의 주관적 평가나 선호도로 인한 손해",
            "정상적인 업무 수행 과정에서 발생할 수 있는 경미한 하자나 오류",
            "도급인이 제공한 자료나 정보의 오류로 인한 손해",
          ],
        },
        "손해배상 청구는 손해 발생 사실을 안 날로부터 1년 내에 행사하여야 한다.",
        "양 당사자는 본 계약과 관련하여 발생할 수 있는 손해를 예방하고 최소화하기 위해 상호 협력하여야 한다.",
      ],
    },
    {
      key: "nda",
      title: "비밀준수",
      when: o.nda,
      clauses: [
        "도급인과 수급인은 본 계약의 이행과정에서 알게 된 상대방의 영업비밀을 본 계약의 이행 이외의 목적으로 이용하여서는 아니 된다.",
        "도급인과 수급인은 제1항의 영업비밀을 해당 소유자의 서면동의 없이 제3자에게 유출하여서는 아니 된다.",
        "도급인과 수급인은 자신의 직원, 대리인, 사용인 등 기타 관련자로 하여금 제1항과 동일한 비밀 준수의무를 지도록 한다.",
        "비밀 준수 기간은 업무 종료 후 1년으로 한다.",
      ],
    },
    {
      key: "end",
      title: "계약의 해제, 해지",
      clauses: [
        {
          text: `본 계약의 당사자 중 일방에게 다음 각 호의 사유가 발생하는 경우 즉시 본 계약의 일부 또는 전부를 해제하거나 해지할 수 있다. 다만, 도급인은 작업 성과물의 완성 정도에 따른 대가를 지급하여야 한다.${o.stop ? " 대가는 {stop}에 따라 계산한다." : ""}`,
          list: [
            "금융기관으로부터 거래정지처분을 받아 이 계약을 이행할 수 없다고 인정되는 경우",
            "감독관청으로부터 영업취소·정지 등의 처분을 받은 경우",
            "어음·수표의 부도, 제3자에 의한 강제집행(가압류 및 가처분 포함), 파산 또는 회생절차의 신청 등 영업상의 중대한 사유가 발생하여 계약을 이행할 수 없다고 인정되는 경우",
            "천재지변, 전쟁, 기타 이에 준하는 불가항력적 사유로 인하여 본 계약을 이행할 수 없다고 인정되는 경우",
          ],
        },
        "본 계약의 당사자는 상대방이 정당한 이유 없이 본 계약을 위반하는 경우에 상당한 기간을 정하여 서면으로 그 시정을 요구하고, 그 기간 내에 시정이 이루어지지 않은 때에는 본 계약의 전부 또는 일부를 해제하거나 해지할 수 있다.",
        "제1항 또는 제2항에 의하여 계약이 해제·해지된 때에는 각 당사자의 상대방에 대한 일체의 채무는 기한의 이익을 상실하며, 지체 없이 이를 변제하여야 한다.",
      ],
    },
    {
      key: "stop",
      title: "작업 중단 시 기성고 산정",
      when: o.stop,
      clauses: [
        {
          text: "계약 중도 해지 시 기성고는 다음 산식에 따라 산정하며, 계약금액을 넘을 수 없다. 기성고 = 계약금액 × (실제 진행률 + 초기 작업 보상률)",
          list: ["실제 진행률: 합의된 단위 작업별 진척도의 합", "초기 작업 보상률: 20% (요구분석, 설계 등 초기 작업 보상)"],
        },
        "진행률 산정에 이견이 있을 경우, 한국소프트웨어산업협회 등 전문기관의 감정을 받을 수 있다.",
      ],
    },
    {
      key: "force",
      title: "불가항력",
      clauses: [
        "천재지변, 전쟁, 폭동, 감염병 등 불가항력적 사유로 계약 이행이 불가능한 경우 상호 협의하에 계약을 조정하거나 해지할 수 있다.",
        "불가항력 사유 발생 시 양 당사자는 상대방에게 즉시 통지하여야 한다.",
      ],
    },
    {
      key: "notice",
      title: "통지",
      clauses: [
        "본 계약과 관련한 통지는 계약서에 기재된 상대방의 주소지로 우편 또는 팩스로 하며, 양 당사자는 주소지가 변경되는 경우 지체 없이 상대방에게 통지하여야 한다.",
        "통지의 효력은 통지가 상대방에게 도달한 날부터 발생한다. 다만, 상대방이 주소지 변경을 통지하지 않아 통지가 도달하지 않은 경우에는 통상적으로 도달하였을 때를 기준으로 한다.",
      ],
    },
    {
      key: "dispute",
      title: "이의 및 분쟁의 해결",
      clauses: [
        "계약에 관하여 상호 이견이 있을 경우 우선적으로 서면상의 자료에 따르며 자료가 없는 경우에는 상관습에 따르는 것으로 하고, 그래도 해결이 되지 않을 경우 상호 협의하여 해결한다.",
        {
          text: "제1항에 의한 해결이 되지 않을 경우, 양 당사자는 다음 각 호의 순서에 따라 분쟁해결을 진행한다.",
          list: ["「하도급거래 공정화에 관한 법률」 제24조에 따른 하도급분쟁조정협의회의 조정", "대한상사중재원의 중재"],
        },
        "중재는 대한상사중재원의 중재규칙에 따라 서울에서 진행하며, 중재인은 1인으로 한다.",
        "중재판정은 최종적이며 양 당사자를 구속한다. 양 당사자는 중재판정에 따를 것을 확약한다.",
        "본 조항은 본 계약의 해제, 해지 등의 경우에도 독립적으로 유효하다.",
      ],
    },
    {
      key: "court",
      title: "관할 법원",
      clauses: ["본 계약과 관련하여 {dispute}의 분쟁해결 절차를 거친 후에도 해결되지 않은 분쟁에 대해서는 서울중앙지방법원을 제1심 관할법원으로 한다."],
    },
  ];

  const on = drafts.filter((d) => d.when !== false);
  // 다른 조항이 "제○조"로 가리키는 조항은 빼면 계약서가 어긋나서 남겨 둬요
  const linked = new Set(["pay", ...[...JSON.stringify(on).matchAll(/\{(\w+)\}/g)].map((m) => m[1])]);
  const isRemoved = (d: Draft) => Boolean(edits[d.key]?.removed) && !linked.has(d.key);
  const kept = on.filter((d) => !isRemoved(d));
  if (edits[EXTRA]) kept.push({ key: EXTRA, title: EXTRA_TITLE, clauses: [""] });
  const numbers = new Map(kept.map((d, i) => [d.key, i + 1]));
  const ref = (t: string) => t.replace(/\{(\w+)\}/g, (_, k: string) => `제${numbers.get(k)}조`);
  const articles = kept.map((d, i): Article => {
    const original = {
      title: d.title,
      clauses: d.clauses.filter((c) => c !== false).map((c) => (typeof c === "string" ? { text: ref(c) } : { ...c, text: ref(c.text) })),
    };
    const edit = edits[d.key]?.removed ? undefined : edits[d.key];
    return {
      key: d.key,
      no: i + 1,
      title: edit?.title ?? original.title,
      clauses: edit?.clauses ?? original.clauses,
      original,
      edited: Boolean(edit),
      stale: Boolean(edit) && d.key !== EXTRA && edit!.base !== baseOf({ original }),
      removable: !linked.has(d.key),
    };
  });

  const party = (company: string, name: string, biz: string, address: string, contact: string): [string, string][] => [
    ["회사명", orBlank(company)],
    ["대표자명", orBlank(name)],
    ["사업자등록번호", orBlank(biz)],
    ["주소", orBlank(address)],
    ["연락처", orBlank(contact)],
  ];

  return {
    theirs: party(f.company, f.name, f.biz, join(f.address, f.addressMore), f.contact),
    mine: party(f.myCompany, f.myName, f.myBiz, join(f.myAddress, f.myAddressMore), f.myContact),
    summary: [
      ["용역 명칭", orBlank(f.project)],
      ["계약 금액", amount],
      ["대금 지불 방법", `제${numbers.get("pay")}조에 따름`],
      ["계약 기간", `계약 체결일부터 최종 검수 완료일까지. 작업 기간은 ${date(f.start)}부터 ${date(f.end)}까지${seed.days > 0 ? `(견적 기준 작업 ${seed.days}일)` : ""}`],
      ["입금 계좌", f.accountNo.trim() ? `${join(f.bank, f.accountNo)} (예금주 ${orBlank(f.holder || f.myName)})` : BLANK],
      ["세금계산서", "수급인은 보수를 받을 때마다 도급인 앞으로 세금계산서를 발행한다."],
    ],
    payments,
    articles,
    removed: on.filter(isRemoved).map((d) => ({ key: d.key, title: d.title })),
    sign: { theirs: [f.company, f.name].map((v) => v.trim()).filter(Boolean).join(" "), mine: [f.myCompany, f.myName].map((v) => v.trim()).filter(Boolean).join(" ") },
  };
}

/** 누구나 보는 빈 양식 (/contract). 선금 50%, 수정 2회, 납품 후 7일은 새 디자이너의 처음 값과 같아요 */
const BLANK_SEED: ContractSeed = {
  quoteId: "", quotedAt: date(""), total: 0, days: 0, start: "", project: "", scope: "", client: "", clientContact: "",
  studio: "", designer: "", email: "", upfront: 50, revisions: 2, afterDays: 7, source: true,
};
export const blankOptions = (): Options => ({ ...seedChoices(BLANK_SEED), bond: false });
/** 손으로 적는 양식이라 서명 줄에도 이름 쓸 자리를 둬요 */
export const blankContract = (o: Options): Contract => ({ ...buildContract(seedFields(BLANK_SEED), o, BLANK_SEED), sign: { mine: BLANK, theirs: BLANK } });
