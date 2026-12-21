// 전화번호 확인. 화면과 서버가 같은 규칙을 써요.

const digits = (s: string) => s.replace(/\D/g, "");

/** 페이앱 결제창이 받는 휴대폰 번호인지. 010은 꼭 11자리여야 해요 (모자라면 오류 40018) */
export const isMobile = (s: string) => /^(010\d{8}|01[16789]\d{7,8})$/.test(digits(s));

/** 연락처로 쓸 수 있는지. 일반 전화와 해외 번호도 받고, 01로 시작하면 휴대폰 자릿수까지 봐요 */
export const isPhone = (s: string) => {
  const d = digits(s);
  return d.startsWith("01") ? isMobile(d) : d.length >= 9 && d.length <= 15;
};

export const PHONE_ERROR = "전화번호 자릿수를 확인해 주세요. 010으로 시작하면 숫자가 모두 11개예요.";
