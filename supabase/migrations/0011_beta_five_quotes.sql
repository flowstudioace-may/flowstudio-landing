-- [S14] Beta 무료 견적을 한 계정에 2건에서 5건으로 늘려요 (docs/decisions.md D43)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 눌러요.
-- 두 번 눌러도 한 번만 늘어나요.
begin;

do $$
declare
  now_default text;
begin
  -- 동시에 저장되는 견적과 숫자가 어긋나지 않게 잠깐 잠가요
  lock table public.studios in access exclusive mode;

  select column_default into now_default
  from information_schema.columns
  where table_schema = 'public' and table_name = 'studios' and column_name = 'quotes_left';

  if now_default like '2%' or now_default like '''2''%' then
    -- 이미 가입한 디자이너도 3건을 더 받아요. 제한이 없는 계정(null)은 그대로예요
    update public.studios set quotes_left = quotes_left + 3 where quotes_left is not null;
    alter table public.studios alter column quotes_left set default 5;
  end if;
end $$;

commit;

-- 확인: 5가 나오면 끝이에요
select column_default as "새 계정의 무료 견적 수"
from information_schema.columns
where table_schema = 'public' and table_name = 'studios' and column_name = 'quotes_left';
