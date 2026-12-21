-- 강의 신청서를 구글 시트 대신 우리 DB에 저장해요 (docs/decisions.md D30)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 눌러요.
begin;

create table public.class_applications (
  id            uuid primary key default gen_random_uuid(),
  studio_slug   text not null default 'flowstudio' references public.studios (slug),
  course        text not null check (char_length(course) between 1 and 60),
  name          text not null check (char_length(name) between 1 and 50),
  phone         text not null check (char_length(phone) between 9 and 30),
  days          text[] not null default '{}'  -- 가능한 날짜 (원데이클래스)
                check (cardinality(days) <= 20 and pg_column_size(days) < 2000),
  contacted_at  timestamptz,                  -- 연락을 마친 시각. 비어 있으면 아직이에요
  created_at    timestamptz not null default now()
);

create index class_applications_studio_created_idx
  on public.class_applications (studio_slug, created_at desc);

alter table public.class_applications enable row level security;

-- 고객은 넣기만 할 수 있어요. 읽기는 아예 막아요
revoke all on public.class_applications from anon, authenticated;
grant insert (studio_slug, course, name, phone, days) on public.class_applications to anon;
grant select on public.class_applications to authenticated;
grant update (contacted_at) on public.class_applications to authenticated;

-- 규칙 J: 고객은 새 신청만 넣을 수 있다
create policy "고객은 새 강의 신청을 넣을 수 있다"
  on public.class_applications for insert
  to anon
  with check (studio_slug = 'flowstudio' and contacted_at is null);

-- 규칙 K: 내가 주인인 스튜디오의 신청만 보인다
create policy "디자이너는 자기 스튜디오 강의 신청만 볼 수 있다"
  on public.class_applications for select
  to authenticated
  using (exists (
    select 1 from public.studios s
    where s.slug = class_applications.studio_slug and s.owner_id = (select auth.uid())
  ));

-- 규칙 L: 내가 주인인 스튜디오의 신청만 연락 완료로 바꿀 수 있다
create policy "디자이너는 자기 스튜디오 강의 신청만 연락 완료로 바꿀 수 있다"
  on public.class_applications for update
  to authenticated
  using (exists (
    select 1 from public.studios s
    where s.slug = class_applications.studio_slug and s.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.studios s
    where s.slug = class_applications.studio_slug and s.owner_id = (select auth.uid())
  ));

commit;
