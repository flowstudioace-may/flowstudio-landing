// 사이트 메뉴 (2depth)
// 견적 문의는 메뉴 대신 오른쪽 아래 떠 있는 버튼(app/QuoteFab.tsx)으로 보여줘요.
// 클래스 페이지(public/class/index.html, public/class/designer/index.html)도 같은 메뉴를 직접 그려요.
// 메뉴를 바꾸면 그 두 파일도 같이 바꿔 주세요.

export type NavChild = { href: string; label: string; desc: string };
export type NavItem =
  | { label: string; href: string; beta?: boolean; children?: undefined }
  /** under: 메뉴에는 없지만 이 묶음에 속하는 주소 */
  | { label: string; href?: undefined; beta?: boolean; under?: string[]; children: NavChild[] };

export const NAV: NavItem[] = [
  { label: "홈", href: "/" },
  { label: "포트폴리오", href: "/portfolio" },
  { label: "블로그", href: "/blog" },
  // 디자이너용 견적 도구 FAIRQUOTE. 이름 옆에 Beta 뱃지가 붙어요 (docs/decisions.md D41)
  {
    label: "견적서 만들기",
    beta: true,
    under: ["/join", "/login"],
    children: [
      { href: "/beta", label: "서비스소개", desc: "FAIRQUOTE 알아보기" },
      { href: "/contract", label: "계약서 양식", desc: "로그인 없이 보고 PDF로 저장" },
      { href: "/pricing", label: "요금제", desc: "출시 예정 가격 보기" },
      // 로그인하지 않았으면 proxy.ts가 로그인 화면으로 보내요
      { href: "/studio", label: "마이페이지", desc: "내 링크와 받은 견적" },
    ],
  },
  {
    label: "클래스",
    children: [
      { href: "/class", label: "초기창업 AX클래스", desc: "4주 16시간 과정" },
      { href: "/class/designer", label: "포트폴리오 웹 원데이클래스", desc: "하루 과정" },
    ],
  },
];
