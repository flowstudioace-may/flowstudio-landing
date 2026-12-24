// 블로그 글 목록 (/blog)
//
// 글 추가하는 법
// 1) 아래 POSTS 맨 위에 한 덩어리를 추가해요. 날짜가 최근인 글이 저절로 먼저 보여요.
// 2) slug는 글 주소예요. 영어 소문자와 -만 쓰고, 한번 올린 뒤에는 바꾸지 않아요. (공유한 링크가 끊겨요)
// 3) 본문은 문단 "...", 소제목 { h }, 목록 { list }, 표 { rows }, 그림 { img } 다섯 가지로 써요.
// 4) 그림은 public/blog/에 넣어요. 표지는 가로 1800, 세로 1200이에요. alt에는 그림 내용을 글로 적어요.
//    그림 속 글자는 휴대폰에서도 읽히게 크게 써요. 뜻 없는 장식 사진은 넣지 않아요.
// 고객 이름이나 고객에게 준 금액은 쓰지 않아요. 말투는 docs/09_korean-writing.md를 따라요.

export type Picture = {
  src: string;
  /** 그림을 못 보는 사람에게 읽어 주는 설명 */
  alt: string;
  width: number;
  height: number;
};

export type Block =
  | string
  | { h: string }
  | { list: string[] }
  /** 표. 첫 줄은 제목 줄이에요 */
  | { rows: string[][] }
  | { img: Picture; caption?: string };

export type Post = {
  slug: string;
  title: string;
  /** 목록과 검색 결과에 보이는 한두 문장 */
  summary: string;
  category: string;
  /** 올린 날 (YYYY-MM-DD) */
  date: string;
  /** 목록, 글 맨 위, 공유 미리보기에 보이는 그림 */
  cover: Picture;
  body: Block[];
};

const ALL: Post[] = [];

/** 최근 글이 먼저. 날짜가 같으면 위에 적은 글이 먼저예요 */
export const POSTS = [...ALL].sort((a, b) => b.date.localeCompare(a.date));

/** 2026-12-21 → 2026년 12월 21일 */
export function dateLabel(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}
