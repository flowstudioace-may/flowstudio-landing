/**
 * [S14] 베타테스터 모집 내용. /beta의 모집 안내와 궁금한 점, 가입 동의가 같이 써요 (docs/decisions.md D52)
 * 신청은 Tally에서 받아요. 조건을 바꾸면 Tally 양식의 안내도 같이 고쳐요
 */
export const TESTER = {
  /** 5명을 다 뽑으면 false로 바꿔요. /beta에서 모집 안내와 신청 버튼이 사라져요 */
  open: true,
  people: 5,
  weeks: 8,
  applyUrl: "https://tally.so/r/RWRjQd",
} as const;

/** 베타테스터가 받는 것 */
export const TESTER_GIFTS = [
  { title: "평생 무료", body: "나중에 유료로 바뀌어도 돈을 내지 않아요." },
  { title: "견적 개수 제한 없음", body: "다른 Beta 계정과 달리 견적을 몇 건이든 받아요." },
  { title: "원하는 기능 개발", body: "일하면서 필요한 기능을 말하면 만들어 드려요." },
];

/** 베타테스터가 함께해 줄 일 */
export const TESTER_TASKS: [string, string][] = [
  ["기간", `권한이 열린 날부터 ${TESTER.weeks}주`],
  ["견적", "한 달에 2~3건 이상 써보기"],
  ["의견", "쓰다가 불편한 점을 그때그때 보내기"],
  ["기능 확인", "가입과 설정, 견적 링크와 고객 질문, 견적서, 계약서와 PDF를 휴대폰과 컴퓨터에서 한 번씩 써보기"],
  ["인터뷰", "온라인으로 30분씩 2번. 2주쯤 썼을 때와 끝날 때"],
];
