-- 작업별 공수일. 대시보드의 "공수일" 탭에서 고쳐요 (docs/decisions.md D31)
-- 저장한 값이 없으면 코드의 처음 값(lib/pricing.ts)을 써요.
begin;

create table public.work_days (
  studio_slug  text primary key references public.studios (slug),
  days         jsonb not null check (jsonb_typeof(days) = 'object' and pg_column_size(days) < 4000),
  updated_at   timestamptz not null default now()
);

alter table public.work_days enable row level security;

revoke all on public.work_days from anon, authenticated;
grant select on public.work_days to anon, authenticated;
grant insert, update on public.work_days to authenticated;

-- 규칙 M: 견적을 계산하려면 누구나 읽을 수 있어야 해요 (견적서에도 나오는 숫자예요)
create policy "공수일은 누구나 읽을 수 있다"
  on public.work_days for select
  to anon, authenticated
  using (true);

-- 규칙 N: 내가 주인인 스튜디오의 공수일만 넣고 고칠 수 있다
create policy "디자이너는 자기 스튜디오 공수일만 넣을 수 있다"
  on public.work_days for insert
  to authenticated
  with check (exists (
    select 1 from public.studios s
    where s.slug = work_days.studio_slug and s.owner_id = (select auth.uid())
  ));

create policy "디자이너는 자기 스튜디오 공수일만 고칠 수 있다"
  on public.work_days for update
  to authenticated
  using (exists (
    select 1 from public.studios s
    where s.slug = work_days.studio_slug and s.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.studios s
    where s.slug = work_days.studio_slug and s.owner_id = (select auth.uid())
  ));

commit;
