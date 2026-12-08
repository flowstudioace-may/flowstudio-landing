// 포트폴리오 목록
// 작업을 추가하려면: 이미지를 public/portfolio/ 에 넣고, 아래 목록에 한 줄을 추가해요.
// 위에 있는 작업일수록 먼저 보여요. 홈 화면에는 맨 위 4개만 나와요.

export type Work = {
  /** 영문 이름 */
  en: string;
  /** 한글 이름 */
  kr: string;
  /** 한 줄 소개 */
  tagline: string;
  /** 업종 */
  category: string;
  /** 사이트 화면 이미지 (public 폴더 기준 경로) */
  img: string;
  /** 이미지 원본 가로·세로 크기 (px) */
  w: number;
  h: number;
  /** 겹친 이미지로 보여줄 때 앞에 올릴 카드 이미지 */
  fg?: string;
};

export const WORKS: Work[] = [
  { en: "DONGHAE", kr: "동해형씨", tagline: "Save the sea with pets", category: "반려동물 · 친환경", img: "/portfolio/pf16.jpg", w: 1304, h: 9175 },
  { en: "KUKMIN VISION CLUB", kr: "국민비전클럽", tagline: "Together for a better vision", category: "종교 · 단체", img: "/portfolio/pf11-bg.jpg", fg: "/portfolio/pf11-card.png", w: 1930, h: 1366 },
  { en: "CHEORIGO", kr: "처리고", tagline: "Food waste, handled on site", category: "친환경 · 제조", img: "/portfolio/pf5.jpg", w: 1000, h: 7235 },
  { en: "SH TAX", kr: "SH 세무회계", tagline: "Tax advice that stays with you", category: "세무 · 회계", img: "/portfolio/pf13.jpg", w: 1000, h: 4668 },
  { en: "EOS SIGN DESIGN", kr: "이오스 사인디자인", tagline: "Signs that change sales", category: "간판 · 디자인", img: "/portfolio/pf10.jpg", w: 1000, h: 5807 },
  { en: "ASSESSTO", kr: "어세스토", tagline: "Hiring decisions backed by data", category: "HR · SaaS", img: "/portfolio/pf14.jpg", w: 1000, h: 3058 },
  { en: "EOS PAYMENTS", kr: "이오스 페이먼츠", tagline: "Safer, faster payments", category: "결제 · 핀테크", img: "/portfolio/pf15.jpg", w: 1304, h: 5015 },
  { en: "GUNTOO", kr: "건투", tagline: "Wishing you Guntoo", category: "스포츠 용품", img: "/portfolio/pf2.jpg", w: 1000, h: 2168 },
  { en: "GH PARTNERS", kr: "GH 파트너스", tagline: "Innovation beyond limits", category: "금융", img: "/portfolio/pf3.jpg", w: 1000, h: 4231 },
  { en: "MYUNG SUN", kr: "명선교회", tagline: "Love God, love neighbors", category: "종교 · 단체", img: "/portfolio/pf4.jpg", w: 1000, h: 2862 },
  { en: "EHC", kr: "환경보건통합정보시스템", tagline: "Environmental health for everyone", category: "공공기관", img: "/portfolio/pf6.jpg", w: 818, h: 2185 },
  { en: "SUJI BANGJU", kr: "수지방주교회", tagline: "A church for the neighborhood", category: "종교 · 단체", img: "/portfolio/pf7.jpg", w: 1000, h: 2103 },
  { en: "ENV RELIEF", kr: "환경피해구제 통합지원 서비스", tagline: "One-stop relief support", category: "공공기관", img: "/portfolio/pf8.jpg", w: 1000, h: 1692 },
  { en: "OHJIC", kr: "오직", tagline: "Digital tools for churches", category: "IT 서비스", img: "/portfolio/pf9.jpg", w: 1000, h: 3424 },
  { en: "KIDS SPACE", kr: "어린이활동공간", tagline: "Safer spaces for children", category: "공공기관", img: "/portfolio/pf12.jpg", w: 1000, h: 1533 },
];
