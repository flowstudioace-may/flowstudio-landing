// 카카오톡 같은 앱 안에서 열리는 브라우저. 구글 로그인과 파일 저장이 막혀 있어서 다른 브라우저로 안내해요.

const APPS: [RegExp, string][] = [
  [/KAKAOTALK/i, "카카오톡"],
  [/Instagram/i, "인스타그램"],
  [/NAVER\(inapp/i, "네이버 앱"],
  [/FBAN|FBAV/i, "페이스북"],
  [/\bLine\//i, "라인"],
  [/; wv\)/, "앱"],
];

/** 앱 안에서 열렸으면 그 앱의 이름, 아니면 빈 글자 */
export const inAppName = (ua: string) => APPS.find(([re]) => re.test(ua))?.[1] ?? "";

/** 휴대폰의 원래 브라우저로 여는 주소. 방법이 없으면 null */
export function externalUrl(url: string, ua: string): string | null {
  if (/KAKAOTALK/i.test(ua)) return `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`;
  if (/Android/i.test(ua)) return `intent://${url.replace(/^https?:\/\//, "")}#Intent;scheme=https;action=android.intent.action.VIEW;end`;
  return null;
}
