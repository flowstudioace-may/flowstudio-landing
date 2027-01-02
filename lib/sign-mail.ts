import type { Contract } from "./contract";

// 전자서명 메일의 글. 고객이 받는 글이라 합니다체로 써요

const FOOT = "※ 이 메일은 발신 전용이라 답장을 받을 수 없습니다.\nFLOW STUDIO · https://flowdesignstudio.kr";
const one = (v: unknown) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 100);

export function requestMail(content: Contract, studio: { name: string; contact_email: string | null }, link: string) {
  const row = (key: string) => one(content.summary.find(([k]) => k === key)?.[1]);
  const client = one(content.sign.theirs);
  const until = new Date(Date.now() + 14 * 86_400_000).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Seoul" });
  return [
    `안녕하십니까${client ? `, ${client} 님` : ""}.`,
    `${one(studio.name)}에서 디자인 용역 계약서를 보내드립니다. 아래 내용을 확인하신 뒤 서명해 주시기 바랍니다.`,
    "",
    "■ 계약 개요",
    `- 용역 명칭: ${row("용역 명칭")}`,
    `- 계약 금액: ${row("계약 금액")}`,
    `- 계약 기간: ${row("계약 기간")}`,
    "",
    "■ 서명 방법",
    "1. 아래 주소를 열어 계약서 전문을 읽어 주십시오.",
    "2. [인증번호 받기]를 누르고, 이 메일 주소로 받은 숫자 6자리를 입력해 주십시오.",
    "3. 성함을 적고 서명하신 뒤, 동의에 표시하고 [서명하기]를 눌러 주십시오.",
    "",
    link,
    "",
    `서명 링크는 ${until}까지 열려 있습니다.`,
    "서명이 끝나면 양측에 확인 메일을 보내드리며, 같은 주소에서 계약서를 PDF로 저장하실 수 있습니다.",
    studio.contact_email ? `계약 내용에 관한 문의와 수정 요청은 ${one(studio.contact_email)}(으)로 연락해 주시기 바랍니다.` : "계약 내용에 관한 문의와 수정 요청은 담당 디자이너에게 연락해 주시기 바랍니다.",
    "요청하신 적이 없는 계약이라면 서명하지 마시고 이 메일을 삭제해 주십시오.",
    "",
    "감사합니다.",
    `${one(studio.name)} 드림`,
    "",
    FOOT,
  ].join("\n");
}

export const codeMail = (code: string) =>
  `안녕하십니까.\n계약서 서명을 위한 본인 확인 인증번호를 안내드립니다.\n\n인증번호: ${code}\n\n10분 안에 서명 화면에 입력해 주십시오. 타인에게 알려주지 마십시오.\n요청하신 적이 없다면 이 메일을 삭제해 주십시오.\n\n${FOOT}`;

export const signedMail = (studio: string, link: string) =>
  `안녕하십니까.\n${one(studio)}의 디자인 용역 계약서에 양측 서명이 완료되었습니다.\n\n아래 주소에서 계약 내용을 확인하시고 PDF를 저장해 보관해 주시기 바랍니다.\n${link}\n\n감사합니다.\n\n${FOOT}`;
