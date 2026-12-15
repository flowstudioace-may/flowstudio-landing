-- [S7] 운영자 로그인 + 견적함
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 눌러요.

-- 1) 스튜디오 표: 어느 스튜디오를 누가(로그인 계정) 가지고 있는지 (D8)
create table public.studios (
  slug        text primary key check (slug ~ '^[a-z0-9-]{2,40}$'), -- 견적 주소 (예: flowstudio)
  name        text not null check (char_length(name) between 1 and 60),
  owner_id    uuid references auth.users (id) on delete set null,  -- 주인 계정
  created_at  timestamptz not null default now()
);

create index studios_owner_idx on public.studios (owner_id);

alter table public.studios enable row level security;

-- 첫 번째 스튜디오. 주인(owner_id)은 운영자 계정을 만든 뒤 따로 연결해요.
insert into public.studios (slug, name) values ('flowstudio', 'FLOW STUDIO');

-- 견적은 있는 스튜디오에만 들어갈 수 있게
alter table public.quotes
  add constraint quotes_studio_slug_fkey
  foreign key (studio_slug) references public.studios (slug);

-- 2) 로그인한 디자이너(authenticated)가 할 수 있는 것: 읽기만
grant select on public.studios to authenticated;
grant select on public.quotes to authenticated;

-- 규칙 C: 내가 주인인 스튜디오만 보인다
create policy "디자이너는 자기 스튜디오만 볼 수 있다"
  on public.studios for select
  to authenticated
  using ((select auth.uid()) = owner_id);

-- 규칙 D: 내가 주인인 스튜디오의 견적만 보인다
create policy "디자이너는 자기 스튜디오 견적만 볼 수 있다"
  on public.quotes for select
  to authenticated
  using (
    exists (
      select 1 from public.studios s
      where s.slug = quotes.studio_slug
        and s.owner_id = (select auth.uid())
    )
  );
