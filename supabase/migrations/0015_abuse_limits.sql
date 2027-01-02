-- 로그인 없이 넣는 곳의 도배를 DB에서 막아요. 공개 키로 DB에 직접 넣어도 적용돼요.
-- 숫자는 [가정]이에요. 손님이 늘면 올려 주세요. 여러 번 실행해도 괜찮아요.
begin;

create schema if not exists private;

-- 견적: 스튜디오마다 1시간 30건. 범위를 줄인 견적(무료 횟수 차감 없음)은 하루 20건, 처음 견적과 같은 이메일이어야 해요
create or replace function private.limit_quotes()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  -- 보낸 쪽이 시각을 지난 날짜로 적어 제한을 피하지 못하게 해요
  new.created_at := now();
  if (select count(*) from public.quotes q
      where q.studio_slug = new.studio_slug and q.created_at > now() - interval '1 hour') >= 30 then
    raise exception 'quote rate limit';
  end if;
  if new.answers ? 'scope_from' then
    if not exists (
      select 1 from public.quotes q
      where q.id::text = new.answers ->> 'scope_from' and q.studio_slug = new.studio_slug
        and btrim(q.client_email) = btrim(new.client_email)
    ) then
      raise exception 'invalid scope quote';
    end if;
    if (select count(*) from public.quotes q
        where q.studio_slug = new.studio_slug and q.answers ? 'scope_from'
          and q.created_at > now() - interval '1 day') >= 20 then
      raise exception 'quote rate limit';
    end if;
  end if;
  return new;
end;
$$;

-- 첨부 파일: 스튜디오마다 하루 50개
create or replace function private.limit_quote_photos()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  new.created_at := now();
  if (select count(*) from public.quote_photos p
      join public.quotes q on q.id = p.quote_id
      where q.studio_slug = (select x.studio_slug from public.quotes x where x.id = new.quote_id)
        and p.created_at > now() - interval '1 day') >= 50 then
    raise exception 'upload rate limit';
  end if;
  return new;
end;
$$;

-- 강의 신청: 같은 번호는 하루 3건, 전체는 하루 100건
create or replace function private.limit_class_applications()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  new.created_at := now();
  if (select count(*) from public.class_applications a
      where a.created_at > now() - interval '1 day'
        and regexp_replace(a.phone, '\D', '', 'g') = regexp_replace(new.phone, '\D', '', 'g')) >= 3
    or (select count(*) from public.class_applications a
      where a.created_at > now() - interval '1 day') >= 100 then
    raise exception 'application rate limit';
  end if;
  return new;
end;
$$;

-- 견적 시작 횟수: 스튜디오마다 하루 200번
create or replace function private.limit_quote_starts()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  new.created_at := now();
  if (select count(*) from public.quote_starts s
      where s.studio_slug = new.studio_slug and s.created_at > now() - interval '1 day') >= 200 then
    raise exception 'start rate limit';
  end if;
  return new;
end;
$$;

revoke all on function private.limit_quotes() from public;
revoke all on function private.limit_quote_photos() from public;
revoke all on function private.limit_class_applications() from public;
revoke all on function private.limit_quote_starts() from public;

drop trigger if exists limit_quotes_on_insert on public.quotes;
create trigger limit_quotes_on_insert before insert on public.quotes
  for each row execute function private.limit_quotes();
drop trigger if exists limit_quote_photos_on_insert on public.quote_photos;
create trigger limit_quote_photos_on_insert before insert on public.quote_photos
  for each row execute function private.limit_quote_photos();
drop trigger if exists limit_class_applications_on_insert on public.class_applications;
create trigger limit_class_applications_on_insert before insert on public.class_applications
  for each row execute function private.limit_class_applications();
drop trigger if exists limit_quote_starts_on_insert on public.quote_starts;
create trigger limit_quote_starts_on_insert before insert on public.quote_starts
  for each row execute function private.limit_quote_starts();

commit;

select '성공! 도배 방지 제한을 걸었어요' as "결과";
