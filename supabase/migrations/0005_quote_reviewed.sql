-- 견적함 "확인 완료"
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 눌러요.

begin;

-- 1) 디자이너가 확인을 마친 시각. 비어 있으면 아직 확인 전이에요.
alter table public.quotes add column reviewed_at timestamptz;

-- 2) 고객이 견적을 넣을 때 "확인 완료"로 꾸며서 넣지 못하게 규칙 A에 조건을 더해요.
alter policy "고객은 새 견적을 넣을 수 있다"
  on public.quotes
  with check (status = 'new' and reviewed_at is null);

-- 3) 로그인한 디자이너는 이 칸만 바꿀 수 있어요. 금액이나 답변은 못 바꿔요.
revoke update on public.quotes from anon, authenticated;
grant update (reviewed_at) on public.quotes to authenticated;

-- 규칙 I: 내가 주인인 스튜디오의 견적만 확인 완료로 바꿀 수 있다
create policy "디자이너는 자기 스튜디오 견적만 확인 완료로 바꿀 수 있다"
  on public.quotes for update
  to authenticated
  using (
    exists (
      select 1 from public.studios s
      where s.slug = quotes.studio_slug
        and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.studios s
      where s.slug = quotes.studio_slug
        and s.owner_id = (select auth.uid())
    )
  );

commit;
