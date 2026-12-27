// 전화번호 확인. 화면과 서버가 같은 규칙을 써요.

const digits = (s: string) => s.replace(/\D/g, "");

/** 페이앱 결제창이 받는 휴대폰 번호인지. 010은 꼭 11자리여야 해요 (모자라면 오류 40018) */
export const isMobile = (s: string) => /^(010\d{8}|01[16789]\d{7,8})$/.test(digits(s));

/** 연락처로 쓸 수 있는지. 휴대폰, 지역번호·070, 1588 같은 대표번호, +로 시작하는 해외 번호를 받아요 */
export const isPhone = (s: string) => {
  const d = digits(s);
  if (s.trim().startsWith("+")) return /^[1-9]\d{7,14}$/.test(d);
  return isMobile(d) || /^(02\d{7,8}|0[3-8]\d{8,10}|1[568]\d{6})$/.test(d);
};

/** 적는 대로 하이픈을 넣어요. 01012345678 → 010-1234-5678. 해외 번호(+)는 그대로 둬요 */
export function formatPhone(s: string) {
  if (s.trim().startsWith("+")) return s;
  const d = digits(s).slice(0, 12);
  const join = (...at: number[]) => [0, ...at].map((from, i) => d.slice(from, at[i])).filter(Boolean).join("-");
  if (/^1[568]/.test(d)) return join(4);
  const area = d.startsWith("02") ? 2 : d.startsWith("050") && d.length === 12 ? 4 : 3;
  // 가운데가 세 자리인 번호(02-123-4567)와 네 자리인 번호를 나눠요
  return join(area, d.length - area > 7 ? d.length - 4 : area + 3);
}

export const PHONE_ERROR = "전화번호를 다시 확인해 주세요. 예: 010-1234-5678";
