-- [S14] Beta를 초대 코드 없이 링크만으로 가입하게 바꿔요 (docs/decisions.md D39)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 눌러요.
-- 가입을 멈추고 싶으면 Supabase의 Authentication 설정에서 새 가입을 꺼요.
begin;

-- 가입하면 스튜디오를 한 번에 만들어요. 빠진 내용이 있거나 주소가 겹치면 계정도 생기지 않아요
create or replace function private.open_studio()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  if m ->> 'designer_name' is null or m ->> 'rate_small' is null or m ->> 'rate_large' is null or m ->> 'career' is null then
    raise exception 'signup is not complete';
  end if;

  insert into public.studios
    (slug, name, owner_id, designer_name, contact_email, rate_small, rate_large, career, share_stats, agreed_at)
  values
    (m ->> 'slug', m ->> 'studio_name', new.id, m ->> 'designer_name', new.email,
     (m ->> 'rate_small')::integer, (m ->> 'rate_large')::integer, m ->> 'career',
     coalesce((m ->> 'share_stats')::boolean, false), now());
  return new;
end;
$$;

-- 가입 전에 견적 주소가 이미 있는지만 알려줘요
create function private.slug_taken(p_slug text)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.studios where slug = p_slug); $$;
revoke all on function private.slug_taken(text) from public;
grant execute on function private.slug_taken(text) to anon, authenticated;
create function public.slug_taken(p_slug text)
returns boolean language sql stable set search_path = ''
as $$ select private.slug_taken(p_slug); $$;
revoke all on function public.slug_taken(text) from public;
grant execute on function public.slug_taken(text) to anon, authenticated;

commit;
