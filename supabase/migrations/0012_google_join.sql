-- Google 계정으로만 가입하기, 견적서에 경력 보여주기 (docs/decisions.md D45, D46)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 눌러요. 두 번 눌러도 괜찮아요.
-- 이미 가입한 계정과 견적은 바뀌지 않아요.
begin;

-- 1) 고객이 주소를 아는 스튜디오의 경력을 읽을 수 있어요. 일단가가 평균 이상이면 견적서에 보여줘요
grant select (career) on public.studios to anon;

-- 2) 새 계정은 이메일과 비밀번호로 만들 수 없어요. 스튜디오는 로그인한 다음 3)에서 만들어요
create or replace function private.open_studio()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.raw_app_meta_data ->> 'provider' = 'email' then
    raise exception 'google signup only';
  end if;
  return new;
end;
$$;

-- 3) Google로 로그인한 사람이 자기 스튜디오를 하나 만들어요
--    'ok', 'slug'(주소가 이미 있음), 'exists'(이미 스튜디오가 있음)
create or replace function private.create_studio(p_slug text, p_name text, p_designer text, p_rate_small integer, p_rate_large integer, p_career text)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  mail text;
begin
  if p_designer is null or p_rate_small is null or p_rate_large is null or p_career is null then
    raise exception 'signup is not complete';
  end if;
  -- 두 번 눌러도 하나만 생기게, 내 계정을 잠깐 잠가요
  select email into mail from auth.users where id = me for update;
  if not found then
    raise exception 'login required';
  end if;
  if exists (select 1 from public.studios where owner_id = me) then
    return 'exists';
  end if;
  insert into public.studios (slug, name, owner_id, designer_name, contact_email, rate_small, rate_large, career, agreed_at)
  values (p_slug, p_name, me, p_designer, mail, p_rate_small, p_rate_large, p_career, now())
  on conflict (slug) do nothing;
  return case when found then 'ok' else 'slug' end;
end;
$$;
revoke all on function private.create_studio(text, text, text, integer, integer, text) from public;
grant execute on function private.create_studio(text, text, text, integer, integer, text) to authenticated;

create or replace function public.create_studio(p_slug text, p_name text, p_designer text, p_rate_small integer, p_rate_large integer, p_career text)
returns text language sql volatile set search_path = ''
as $$ select private.create_studio(p_slug, p_name, p_designer, p_rate_small, p_rate_large, p_career); $$;
revoke all on function public.create_studio(text, text, text, integer, integer, text) from public, anon;
grant execute on function public.create_studio(text, text, text, integer, integer, text) to authenticated;

-- 4) 쓰지 않게 된 아이디 찾기를 지워요 (먼저 만들었던 경우에만)
drop function if exists public.login_hint(text, text);
drop function if exists private.login_hint(text, text);

commit;
