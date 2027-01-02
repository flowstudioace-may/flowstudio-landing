# 구글 로그인 켜기 (디자이너용)

코드는 완성돼 있어요. 아래 설정을 순서대로 하면 켜져요. 고객(견적받는 손님)은 로그인하지 않아요.

## 1. 업체에 먼저 보낼 요청

> 디자이너용 Google 로그인을 켜려고 합니다.
> 1. Supabase 프로젝트 URL을 알려주세요. (`https://....supabase.co`)
> 2. `supabase/migrations/0013_google_join.sql`이 실제 DB에 적용돼 있나요? 아직이면 아래 3~5와 같은 날 적용해 주세요. 적용하면 새 이메일 가입이 막힙니다.
> 3. Authentication → Providers → Google을 켜고, 제가 드리는 클라이언트 ID와 Secret을 넣어 주세요.
> 4. Authentication → URL Configuration → Redirect URLs에 추가해 주세요.
>    - `https://flowdesignstudio.kr/auth/callback`
>    - `http://localhost:3000/auth/callback`
> 5. Site URL이 `https://flowdesignstudio.kr`인지 확인해 주세요.

## 2. Google Cloud Console (직접)

1. https://console.cloud.google.com 에서 새 프로젝트를 만들어요. 이름 예: `FAIRQUOTE`
2. "Google 인증 플랫폼"(OAuth 동의 화면)에서 앱 이름, 지원 이메일을 넣고 대상은 "외부"로 해요.
3. 홈페이지 `https://flowdesignstudio.kr`, 개인정보처리방침 `https://flowdesignstudio.kr/privacy`, 승인된 도메인 `flowdesignstudio.kr`을 넣어요.
4. 클라이언트 → 클라이언트 만들기 → "웹 애플리케이션"
5. 승인된 리디렉션 URI: `<업체가 준 Supabase URL>/auth/v1/callback`
6. 클라이언트 ID와 Secret을 업체에 안전하게 전달해요. 채팅이나 GitHub에 올리지 않아요.
7. 게시 상태를 "프로덕션"으로 바꿔요. "테스트"면 등록한 사람만 로그인할 수 있어요.

## 3. 켜기

1. Vercel 환경변수에 `NEXT_PUBLIC_GOOGLE_LOGIN=on`을 넣고 다시 배포해요.
2. 확인: 새 Google 계정으로 가입 → 스튜디오 정보 입력 → 마이페이지 → 로그아웃 → 다시 로그인
3. 켜기 전에: 예전 계정의 이메일이 Google 계정인지 확인해요. Google 계정이 아니면 들어올 수 없어요.
4. 켠 뒤: 예전 이메일과 같은 Google 계정으로 로그인해서 기존 견적이 보이는지 확인해요. 켜면 이메일 로그인과 비밀번호 찾기는 사라져요.
5. 확인이 끝나면 업체에 Supabase의 Email 로그인을 꺼 달라고 요청해요.

문제가 생기면 `NEXT_PUBLIC_GOOGLE_LOGIN`을 지우고 다시 배포해요. `0013`을 적용한 뒤에는 새 이메일 가입이 계속 막혀 있어요.
