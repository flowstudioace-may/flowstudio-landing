/** 사이트 대표 주소. 검색엔진과 공유 미리보기에 이 주소를 알려줘요. */
export const SITE_URL = "https://flowdesignstudio.kr";

/** 문의 이메일. 클래스 페이지 푸터와 개인정보처리방침에 이미 공개한 주소 */
export const CONTACT_EMAIL = "flowstudioace@gmail.com";

/**
 * Google 가입과 로그인을 쓸지. 끄면 이메일로 가입하고 로그인해요 (docs/decisions.md D46)
 * 켜기 전에: Supabase에서 Google을 켜고, Redirect URLs를 넣고, 0013_google_join.sql을 실행해요
 * 기본은 켬이에요. 되돌리려면 환경변수 NEXT_PUBLIC_GOOGLE_LOGIN=off 를 넣고 다시 배포해요 (D58)
 */
export const GOOGLE_LOGIN: boolean = process.env.NEXT_PUBLIC_GOOGLE_LOGIN !== "off";
