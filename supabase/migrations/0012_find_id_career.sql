-- 아이디 찾기, 견적서에 경력 보여주기 (docs/decisions.md D45)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 눌러요. 두 번 눌러도 괜찮아요.
begin;

-- 1) 고객이 주소를 아는 스튜디오의 경력을 읽을 수 있어요. 일단가가 평균 이상이면 견적서에 보여줘요
grant select (career) on public.studios to anon;

-- 2) 아이디 찾기. 견적 주소와 디자이너 이름이 모두 맞으면 가린 이메일만 돌려줘요. 틀리면 null
--    예: sohyun@naver.com → so****@naver.com. 별 개수는 늘 4개라 길이도 알 수 없어요
create or replace function private.login_hint(p_slug text, p_name text)
returns text language sql stable security definer set search_path = ''
as $$
  select left(split_part(u.email, '@', 1), case when char_length(split_part(u.email, '@', 1)) > 3 then 2 else 1 end)
         || '****@' || split_part(u.email, '@', 2)
  from public.studios s
  join auth.users u on u.id = s.owner_id
  where s.slug = p_slug and lower(btrim(s.designer_name)) = lower(btrim(p_name));
$$;
revoke all on function private.login_hint(text, text) from public;
grant execute on function private.login_hint(text, text) to anon, authenticated;

create or replace function public.login_hint(p_slug text, p_name text)
returns text language sql stable set search_path = ''
as $$ select private.login_hint(p_slug, p_name); $$;
revoke all on function public.login_hint(text, text) from public;
grant execute on function public.login_hint(text, text) to anon, authenticated;

commit;
