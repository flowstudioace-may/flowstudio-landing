import { OPTIONS, buildContract, resolveOptions, seedChoices, seedFields, type ContractSeed } from "@/lib/contract";
import ContractToggle, { type IpVersion } from "./ContractToggle";

// 지어낸 디자이너와 고객의 예시예요. 조항 글은 실제 계약서(lib/contract.ts)에서 그대로 가져와요
const SEED: ContractSeed = {
  quoteId: "demo",
  quotedAt: "2027년 1월 11일",
  total: 900_000,
  days: 3,
  start: "2027-01-18",
  project: "모리 카페 브랜딩",
  scope: "로고 디자인\n명함",
  client: "모리 카페",
  clientContact: "",
  studio: "모리 스튜디오",
  designer: "",
  email: "",
  upfront: 50,
  revisions: 2,
  afterDays: 7,
  source: true,
};

const FIELDS = { ...seedFields(SEED), end: "2027-01-29" };
const build = (ip: boolean) => buildContract(FIELDS, resolveOptions({ ...seedChoices(SEED), ip }, FIELDS), SEED);
const CONTRACT = build(true);
const IP = OPTIONS.find((o) => o.id === "ip")!;

/** 켰을 때와 껐을 때 달라지는 항 중 앞의 두 개만 보여줘요. 전문은 계약서 쓰기 화면에 있어요 */
function version(on: boolean): IpVersion {
  const find = (v: boolean) => build(v).articles.find((a) => a.title.startsWith("지식재산권의"))!;
  const mine = find(on);
  const other = new Set(find(!on).clauses.map((c) => c.text));
  return { heading: `제${mine.no}조 (${mine.title})`, clauses: mine.clauses.filter((c) => !other.has(c.text)).slice(0, 2) };
}

/** 계약서 쓰기 화면의 축소판. 지식재산권 스위치만 눌러 볼 수 있어요 */
export default function ContractDemo() {
  return (
    <ContractToggle
      label={IP.label}
      notes={{ on: IP.on, off: IP.off }}
      others={OPTIONS.filter((o) => o.id !== "ip").map((o) => o.label)}
      parties={[
        ["도급인", CONTRACT.sign.theirs],
        ["수급인", CONTRACT.sign.mine],
      ]}
      summary={CONTRACT.summary.filter(([k]) => ["용역 명칭", "계약 금액"].includes(k))}
      on={version(true)}
      off={version(false)}
    />
  );
}
