-- [S14] 페이지 방문과 단계별 횟수를 세요 (docs/decisions.md D51)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 눌러요. 여러 번 실행해도 괜찮아요.
-- 누가 왔는지는 남기지 않아요. 날짜, 단계, 페이지, 홍보 링크별 횟수만 있어요.
begin;

create table if not exists public.site_counts (
  day    date    not null,
  step   text    not null,
  page   text    not null,
  source text    not null,
  total  integer not null default 0,
  primary key (day, step, page, source)
);
-- 표를 직접 읽거나 쓸 수 없고, 아래 두 함수로만 써요
alter table public.site_counts enable row level security;
revoke all on public.site_counts from anon, authenticated;

-- 1) 횟수를 하나 올려요. 단계 이름은 lib/count.ts의 STEPS와 같아야 해요
create or replace function private.count_step(p_step text, p_page text, p_source text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Seoul')::date;
begin
  if p_step is null or p_page is null or p_source is null
    or p_step not in ('visit', 'view', 'quote_start', 'quote_done', 'join_done', 'class_start', 'class_done', 'contract_pdf')
    or p_page !~ '^[a-z0-9/_-]{0,80}$' or length(p_source) > 170 then
    return;
  end if;
  update public.site_counts set total = total + 1
    where day = today and step = p_step and page = p_page and source = p_source;
  if found then return; end if;
  -- 누가 장난으로 표를 채우지 못하게, 하루에 만드는 줄 수를 막아요
  if (select count(*) from public.site_counts where day = today) >= 2000 then return; end if;
  insert into public.site_counts (day, step, page, source, total) values (today, p_step, p_page, p_source, 1)
    on conflict (day, step, page, source) do update set total = public.site_counts.total + 1;
end;
$$;
revoke all on function private.count_step(text, text, text) from public;
grant execute on function private.count_step(text, text, text) to anon;
create or replace function public.count_step(p_step text, p_page text, p_source text)
returns void language sql set search_path = ''
as $$ select private.count_step(p_step, p_page, p_source); $$;
revoke all on function public.count_step(text, text, text) from public, authenticated;
grant execute on function public.count_step(text, text, text) to anon;

-- 2) 최근 며칠의 합계. 운영자가 아니면 빈 값이 돌아가요
create or replace function private.site_overview(p_days integer)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select case when exists (select 1 from public.studios o where o.slug = 'flowstudio' and o.owner_id = (select auth.uid())) then jsonb_build_object(
    'since', (select min(day) from public.site_counts),
    'rows', (select coalesce(jsonb_agg(r), '[]'::jsonb) from (
      select step, page, source, sum(total) as total from public.site_counts
      where day > (now() at time zone 'Asia/Seoul')::date - least(greatest(p_days, 1), 365)
      group by step, page, source
    ) r)
  ) end;
$$;
revoke all on function private.site_overview(integer) from public;
grant execute on function private.site_overview(integer) to authenticated;
create or replace function public.site_overview(p_days integer)
returns jsonb language sql stable set search_path = ''
as $$ select private.site_overview(p_days); $$;
revoke all on function public.site_overview(integer) from public, anon;
grant execute on function public.site_overview(integer) to authenticated;

commit;

-- 새 함수를 사이트가 바로 쓸 수 있게 알리고, 잘 됐는지 보여줘요
notify pgrst, 'reload schema';
select case when to_regprocedure('public.count_step(text,text,text)') is not null and to_regprocedure('public.site_overview(integer)') is not null
  then '성공! 방문 탭을 새로고침하세요' else '실패' end as "결과";
