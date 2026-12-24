// 포트폴리오 프로젝트 목록 (Figma "포폴_2026.02.01" 장표에서 가져왔어요)
//
// 프로젝트 추가하는 법
// 1) 장표 이미지를 public/projects/<slug>/01.webp, 02.webp ... 로 넣어요 (1920×1080)
// 2) 정사각형 표지는 public/projects/<slug>/cover.webp (1080×1080)
// 3) 커서로 쓸 캐릭터는 public/projects/<slug>/cursor.webp (배경 없는 그림, 192px 안쪽)
// 4) 아래 목록에 한 덩어리를 추가해요. 위에 있을수록 먼저 보여요.
// featured: true 인 프로젝트만 메인 화면에 나와요.

export type Project = {
  slug: string;
  title: string;
  /** 한 줄 소개 */
  summary: string;
  tags: string[];
  /** 작업 기간 */
  period: string;
  /** 맡은 역할·기여도 */
  role: string;
  /** 장표 수 (01.webp ~ NN.webp) */
  slides: number;
  /** 메인 화면에 보여줄지 */
  featured: boolean;
  /** 표지에서 제품 화면 확대 배율 (1 = 원본, 크면 오른쪽 중심으로 확대) */
  coverZoom?: number;
};

export const PROJECTS: Project[] = [
  {
    slug: "daengnyang",
    title: "댕냥어보 리워드 캠페인",
    summary: "구매 리워드 카드 수집을 게임처럼 경험하게 만든 캠페인 웹사이트",
    tags: ["CAMPAIGN", "UX", "WEB"],
    period: "2026.06 – 2026.10",
    role: "기획 · UX/UI · 퍼블리싱 100%",
    slides: 11,
    featured: true,
  },
  {
    slug: "abc-nike",
    title: "ABC MART × 나이키 SHOX Z 팝업 키오스크",
    summary: "가상의 캐릭터에 입어 보고, 만들고, 가져가는 참여형 디지털 스타일링 키오스크",
    tags: ["ILLUSTRATION", "KIOSK"],
    period: "2025.11 – 2025.12",
    role: "화면 정의서 · UI · 일러스트 · 모션 (디자인 60%)",
    slides: 7,
    featured: true,
    coverZoom: 1.5,
  },
  {
    slug: "aladin",
    title: "AI를 활용한 리브랜딩 제안",
    summary: "중고책 커머스 서비스 알라딘의 사용성을 개선한 리브랜딩 제안",
    tags: ["BI", "UI UX"],
    period: "2024.12 – 2025.01",
    role: "디자인 100%",
    slides: 7,
    featured: false,
    coverZoom: 1.5,
  },
  {
    slug: "env-health",
    title: "환경보건 데이터 시각화 및 디자인 시스템",
    summary: "공공 환경보건 데이터를 직관적으로 전달하고, 지속 가능한 운영을 위한 디자인 시스템을 구축한 프로젝트",
    tags: ["DESIGN SYSTEM", "DASHBOARD"],
    period: "2024.07 – 2024.12",
    role: "디자인 시스템 정의 · 화면 UI 60p · QA (디자인 100%)",
    slides: 11,
    featured: true,
  },
  {
    slug: "artiverse",
    title: "예술 조각투자 앱 MVP",
    summary: "신진 예술가를 위한 작품 펀딩 앱 MVP",
    tags: ["BI", "UI UX"],
    period: "2024.02 – 2024.03",
    role: "디자인 100%",
    slides: 12,
    featured: true,
    coverZoom: 1.2,
  },
];

/** 포트폴리오에서 마우스를 올리면 커서가 되는 캐릭터 (장표에서 오린 그림) */
export const cursorOf = (p: Project) => `/projects/${p.slug}/cursor.webp`;
export const coverOf = (p: Project) => `/projects/${p.slug}/cover.webp`;
export const slidesOf = (p: Project) =>
  Array.from({ length: p.slides }, (_, i) => `/projects/${p.slug}/${String(i + 1).padStart(2, "0")}.webp`);
