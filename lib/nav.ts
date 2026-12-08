// 사이트 메뉴 (2depth)
// 견적 문의는 메뉴 대신 오른쪽 아래 떠 있는 버튼(app/QuoteFab.tsx)으로 보여줘요.
// 클래스 사이트(flowstudio-landing)의 메뉴도 같은 구조예요. 메뉴를 바꾸면 그쪽 index.html, designer/index.html도 같이 바꿔 주세요.

/** 수업(Class) 사이트 주소 */
export const CLASS_URL = "https://flowstudio-landing-fawn.vercel.app";

export type NavChild = { href: string; label: string; desc: string };
export type NavItem =
  | { label: string; href: string; children?: undefined }
  | { label: string; href?: undefined; children: NavChild[] };

export const NAV: NavItem[] = [
  { label: "홈", href: "/" },
  { label: "포트폴리오", href: "/portfolio" },
  {
    label: "클래스",
    children: [
      { href: `${CLASS_URL}/`, label: "웹사이트 제작반", desc: "4주 16시간 과정" },
      { href: `${CLASS_URL}/designer/`, label: "디자이너 원데이클래스", desc: "하루 과정" },
    ],
  },
];
