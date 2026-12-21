-- [S14] 다른 디자이너에게 열기 (Beta, 초대 코드) (docs/decisions.md D38)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 눌러요.
-- 이 SQL을 먼저 실행하고, 그다음에 가입을 켜요. 초대 코드가 없으면 DB가 가입을 거절해요.
begin;

create schema if not exists private;
grant usage on schema private to anon, authenticated;

-- 1) 디자이너별 설정. FLOW STUDIO(flowstudio)는 지금처럼 코드의 값을 써요
alter table public.studios
  add column designer_name text check (char_length(designer_name) between 1 and 30),
  add column contact_email text check (char_length(contact_email) between 3 and 200),
  add column rate_small    integer check (rate_small between 10000 and 10000000),
  add column rate_large    integer check (rate_large between 10000 and 10000000),
  add column booked_until  date,
  add column revisions     smallint not null default 2 check (revisions between 0 and 20),   -- 0 = 작업 기간 내 제한 없음
  add column after_days    smallint not null default 7 check (after_days between 0 and 90),  -- 납품 후 수정 기간
  add column upfront       smallint not null default 50 check (upfront between 0 and 100),   -- 착수금 %
  add column source_files  boolean not null default true,                                    -- 원본 파일 포함
  add column greeting      text check (char_length(greeting) <= 200),
  add column brand_color   text check (brand_color ~ '^#[0-9a-f]{6}$'),
  add column logo          text check (char_length(logo) <= 140000 and logo ~ '^data:image/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$'),
  add column quotes_left   smallint default 2 check (quotes_left >= 0),  -- 앞으로 받을 수 있는 견적 수. null = 제한 없음
  -- 아래 세 칸은 고객에게 보이지 않아요
  add column career        text check (career in ('1-3', '4-6', '7+')),
  add column share_stats   boolean not null default false,  -- 익명 시세 통계에 동의했는지
  add column agreed_at     timestamptz;                     -- Beta 안내에 동의한 시각

-- FLOW STUDIO는 제한이 없어요
update public.studios set quotes_left = null where slug = 'flowstudio';

-- 기본으로 열려 있을 수 있는 권한을 모두 거두고, 필요한 것만 다시 열어요
revoke all on public.studios from anon, authenticated;
grant select on public.studios to authenticated;

-- 고객은 주소(slug)를 아는 스튜디오 1곳만 읽어요. 목록이나 주인 계정은 볼 수 없어요
grant select (slug, name, designer_name, contact_email, rate_small, rate_large, booked_until, revisions, after_days, upfront, source_files, greeting, brand_color, logo, quotes_left)
  on public.studios to anon;
create policy "고객은 주소를 아는 스튜디오만 볼 수 있다"
  on public.studios for select
  to anon
  using (slug = (current_setting('request.headers', true)::json ->> 'x-studio-slug'));

-- 디자이너는 자기 설정만 고쳐요. 주소와 주인은 못 바꿔요
grant update (name, designer_name, contact_email, rate_small, rate_large, booked_until, revisions, after_days, upfront, source_files, greeting, brand_color, logo, career, share_stats)
  on public.studios to authenticated;
create policy "디자이너는 자기 스튜디오 설정만 고칠 수 있다"
  on public.studios for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

-- 2) 공수일: 다른 디자이너의 공수일을 모아 볼 수 없게 규칙 M을 바꿔요
drop policy "공수일은 누구나 읽을 수 있다" on public.work_days;
create policy "고객은 주소를 아는 스튜디오의 공수일만 볼 수 있다"
  on public.work_days for select
  to anon
  using (
    studio_slug = 'flowstudio'
    or studio_slug = (current_setting('request.headers', true)::json ->> 'x-studio-slug')
  );
create policy "디자이너는 자기 스튜디오 공수일만 볼 수 있다"
  on public.work_days for select
  to authenticated
  using (exists (
    select 1 from public.studios s
    where s.slug = work_days.studio_slug and s.owner_id = (select auth.uid())
  ));

-- 3) 초대 코드. FLOW STUDIO 주인만 만들고 봐요. 코드 하나로 한 명만 가입해요
create table public.invites (
  code        text primary key check (code ~ '^[A-HJ-NP-Z2-9]{12}$'),
  memo        text not null default '' check (char_length(memo) <= 60),
  created_at  timestamptz not null default now(),
  used_at     timestamptz,
  studio_slug text references public.studios (slug) on delete set null
);
alter table public.invites enable row level security;
revoke all on public.invites from anon, authenticated;
grant select, delete on public.invites to authenticated;
grant insert (code, memo) on public.invites to authenticated;

-- 부르는 사람이 FLOW STUDIO 주인인지. 자기 스튜디오만 보이는 규칙 C를 그대로 따라가요
create function private.is_operator()
returns boolean language sql stable set search_path = ''
as $$
  select exists (select 1 from public.studios s where s.slug = 'flowstudio' and s.owner_id = (select auth.uid()));
$$;
revoke all on function private.is_operator() from public;
grant execute on function private.is_operator() to authenticated;

create policy "운영자만 초대 코드를 볼 수 있다"
  on public.invites for select to authenticated using ((select private.is_operator()));
create policy "운영자만 초대 코드를 만들 수 있다"
  on public.invites for insert to authenticated with check ((select private.is_operator()));
create policy "운영자만 안 쓴 초대 코드를 지울 수 있다"
  on public.invites for delete to authenticated using (used_at is null and (select private.is_operator()));

-- 4) 가입: 초대 코드 확인 + 스튜디오 만들기를 한 번에. 하나라도 틀리면 계정도 생기지 않아요
create function private.open_studio()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  update public.invites set used_at = now()
    where code = m ->> 'invite_code' and used_at is null;
  if not found then
    raise exception 'invite code is not valid';
  end if;

  insert into public.studios
    (slug, name, owner_id, designer_name, contact_email, rate_small, rate_large, career, share_stats, agreed_at)
  values
    (m ->> 'slug', m ->> 'studio_name', new.id, m ->> 'designer_name', new.email,
     (m ->> 'rate_small')::integer, (m ->> 'rate_large')::integer, m ->> 'career',
     coalesce((m ->> 'share_stats')::boolean, false), now());

  update public.invites set studio_slug = m ->> 'slug' where code = m ->> 'invite_code';
  return new;
end;
$$;
revoke all on function private.open_studio() from public;
create trigger open_studio_on_signup
  after insert on auth.users
  for each row execute function private.open_studio();

-- 가입 전에 코드와 주소를 확인해요. 'ok', 'code'(코드가 틀림), 'slug'(주소가 이미 있음)만 알려줘요
create function private.check_invite(p_code text, p_slug text)
returns text language sql stable security definer set search_path = ''
as $$
  select case
    when not exists (select 1 from public.invites where code = p_code and used_at is null) then 'code'
    when exists (select 1 from public.studios where slug = p_slug) then 'slug'
    else 'ok'
  end;
$$;
revoke all on function private.check_invite(text, text) from public;
grant execute on function private.check_invite(text, text) to anon, authenticated;
create function public.check_invite(p_code text, p_slug text)
returns text language sql stable set search_path = ''
as $$ select private.check_invite(p_code, p_slug); $$;
revoke all on function public.check_invite(text, text) from public;
grant execute on function public.check_invite(text, text) to anon, authenticated;

-- 5) Beta는 한 계정에 견적 2건까지. 견적이 저장될 때 DB가 하나씩 빼고, 남은 게 없으면 저장을 거절해요.
-- 디자이너와 고객은 남은 수를 바꿀 수 없어요. 나중에 유료로 바꾸면 quotes_left를 늘리거나 null로 바꿔요
create function private.use_quote()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.studios where slug = new.studio_slug and quotes_left is not null) then
    return new;
  end if;
  -- 받은 견적에서 범위만 줄여 다시 받은 견적은 세지 않아요
  if exists (
    select 1 from public.quotes q
    where q.id = (new.answers ->> 'scope_from')::uuid and q.studio_slug = new.studio_slug and q.id <> new.id
  ) then
    return new;
  end if;
  update public.studios set quotes_left = quotes_left - 1 where slug = new.studio_slug and quotes_left > 0;
  if not found then
    raise exception 'beta quote limit';
  end if;
  return new;
end;
$$;
revoke all on function private.use_quote() from public;
create trigger use_quote_on_insert
  after insert on public.quotes
  for each row execute function private.use_quote();

-- 6) 견적을 시작한 횟수. 누가 시작했는지는 남기지 않아요
create table public.quote_starts (
  id          bigint generated always as identity primary key,
  studio_slug text not null references public.studios (slug) on delete cascade,
  created_at  timestamptz not null default now()
);
create index quote_starts_studio_idx on public.quote_starts (studio_slug);
alter table public.quote_starts enable row level security;
revoke all on public.quote_starts from anon, authenticated;
grant insert (studio_slug) on public.quote_starts to anon;
create policy "고객이 견적을 시작하면 횟수만 남긴다"
  on public.quote_starts for insert to anon with check (true);

-- 운영자가 보는 Beta 현황. 숫자만 나오고, 다른 디자이너의 고객 정보는 나오지 않아요
create function private.beta_overview()
returns table (slug text, name text, joined_at timestamptz, share_stats boolean, starts bigint, quotes bigint, quotes_left smallint)
language sql stable security definer set search_path = ''
as $$
  select s.slug, s.name, s.created_at, s.share_stats,
    (select count(*) from public.quote_starts x where x.studio_slug = s.slug),
    -- 고객이 범위만 줄여서 다시 받은 견적은 세지 않아요
    (select count(*) from public.quotes q where q.studio_slug = s.slug and not (q.answers ? 'scope_from')),
    s.quotes_left
  from public.studios s
  where s.slug <> 'flowstudio'
    and exists (select 1 from public.studios o where o.slug = 'flowstudio' and o.owner_id = (select auth.uid()))
  order by s.created_at desc;
$$;
revoke all on function private.beta_overview() from public;
grant execute on function private.beta_overview() to authenticated;
create function public.beta_overview()
returns table (slug text, name text, joined_at timestamptz, share_stats boolean, starts bigint, quotes bigint, quotes_left smallint)
language sql stable set search_path = ''
as $$ select * from private.beta_overview(); $$;
revoke all on function public.beta_overview() from public;
grant execute on function public.beta_overview() to authenticated;

commit;
