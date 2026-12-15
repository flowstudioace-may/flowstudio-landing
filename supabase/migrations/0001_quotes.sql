-- [S6] 견적 저장 + 견적서 링크
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 눌러요.

-- 1) 견적 표
create table public.quotes (
  id            uuid primary key default gen_random_uuid(), -- 링크 주소에 쓰는 긴 번호 (D3)
  studio_slug   text not null default 'flowstudio'          -- 어느 스튜디오 견적인지 (D8)
                check (studio_slug ~ '^[a-z0-9-]{2,40}$'),
  client_name   text not null check (char_length(client_name) between 1 and 100),
  client_email  text not null check (char_length(client_email) between 3 and 200),
  answers       jsonb not null check (pg_column_size(answers) < 20000),
  total         integer not null check (total >= 0),
  needs_review  boolean not null default false,
  status        text not null default 'new' check (status in ('new')),
  created_at    timestamptz not null default now()
);

create index quotes_studio_created_idx on public.quotes (studio_slug, created_at desc);

-- 2) RLS 켜기 (D5). 켜는 순간 규칙이 없는 사람은 아무것도 못 해요.
alter table public.quotes enable row level security;

-- 3) 로그인 안 한 고객(anon)이 쓸 수 있는 것: 넣기, 그리고 "번호를 아는 1건" 읽기
grant insert, select on public.quotes to anon;

-- 규칙 A: 새 견적 넣기만 허용. 상태는 처음 값(new)만 가능.
create policy "고객은 새 견적을 넣을 수 있다"
  on public.quotes for insert
  to anon
  with check (status = 'new');

-- 규칙 B: 읽기는 요청에 x-quote-id 로 보낸 번호와 같은 1건만.
-- 번호를 모르면 목록을 아무리 요청해도 빈 결과가 나와요. (D4)
create policy "고객은 번호를 아는 견적 1건만 읽을 수 있다"
  on public.quotes for select
  to anon
  using (
    id::text = (current_setting('request.headers', true)::json ->> 'x-quote-id')
  );
