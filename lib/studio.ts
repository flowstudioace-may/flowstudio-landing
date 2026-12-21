// 사용자(디자이너) 정보
// 지금은 운영자(FLOW STUDIO) 한 명이라 여기에 적어 둬요.
// 로그인이 생기면 이 값은 디자이너 "내 설정" 화면(/studio/settings)에서 바꾸고 저장해요. (docs/10 D-09)

export type StudioProfile = {
  /** 스튜디오 이름 (견적서 머리말) */
  name: string;
};

export const STUDIO_PROFILE: StudioProfile = {
  name: "FLOW STUDIO",
};
