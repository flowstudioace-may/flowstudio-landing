-- 견적서에 디자이너 경력 보여주기 (docs/decisions.md D45)
-- Supabase 대시보드 > SQL Editor 에 붙여 넣고 Run 을 눌러요. 두 번 눌러도 괜찮아요.
-- 고객이 주소를 아는 스튜디오의 경력만 읽을 수 있어요. 일단가가 평균 이상이면 견적서에 나와요.
grant select (career) on public.studios to anon;
