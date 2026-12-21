-- 레퍼런스 사진
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 눌러요.
-- 사진 파일은 Storage의 비공개 보관함(quote-photos)에, 어느 견적의 사진인지는 이 표에 저장해요.

begin;

-- 1) 사진 표. 견적 1건에 번호 1~5, 그래서 5장까지만 들어가요.
create table public.quote_photos (
  quote_id    uuid not null references public.quotes (id) on delete cascade,
  position    smallint not null check (position between 1 and 5),
  path        text not null unique
              generated always as (quote_id::text || '/' || position::text || '.jpg') stored, -- 보관함 안의 위치
  created_at  timestamptz not null default now(),
  primary key (quote_id, position)
);

alter table public.quote_photos enable row level security;

-- 새 표는 권한을 직접 열어 줘야 해요. 고객은 넣기만, 디자이너는 읽기만 해요.
revoke all on public.quote_photos from anon, authenticated;
grant insert (quote_id, position) on public.quote_photos to anon;
grant select on public.quote_photos to authenticated;

-- 규칙 E: 방금(1시간 안) 만든 내 견적에만 사진을 붙일 수 있다.
-- 견적 번호를 x-quote-id 로 보내야 quotes 규칙 B를 지나서 그 견적이 보여요.
create policy "고객은 방금 만든 견적에 사진을 붙일 수 있다"
  on public.quote_photos for insert
  to anon
  with check (
    exists (
      select 1 from public.quotes q
      where q.id = quote_photos.quote_id
        and q.created_at > now() - interval '1 hour'
    )
  );

-- 규칙 F: 디자이너는 자기 스튜디오 견적의 사진만 볼 수 있다 (quotes 규칙 D를 그대로 따라가요)
create policy "디자이너는 자기 스튜디오 사진만 볼 수 있다"
  on public.quote_photos for select
  to authenticated
  using (
    exists (select 1 from public.quotes q where q.id = quote_photos.quote_id)
  );

-- 2) 사진 보관함: 비공개, 한 장에 1MB까지, JPG만
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('quote-photos', 'quote-photos', false, 1048576, array['image/jpeg']);

-- 표에 먼저 적힌 자리인지 확인해요. 고객은 표를 읽을 수 없어서 이 확인만 대신해 줘요 (맞다/아니다만 알려줌).
-- 밖에서 바로 부를 수 없는 private 공간에 둬요.
create schema if not exists private;
grant usage on schema private to anon;

create function private.can_upload_quote_photo(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.quote_photos p
    where p.path = object_name
      and p.created_at > now() - interval '1 hour'
  );
$$;

revoke all on function private.can_upload_quote_photo(text) from public;
grant execute on function private.can_upload_quote_photo(text) to anon;

-- 규칙 G: 표에 적힌 자리에만 올릴 수 있다. 바꾸기와 지우기 규칙은 없어서 고객은 덮어쓸 수 없어요.
create policy "고객은 정해진 자리에만 사진을 올릴 수 있다"
  on storage.objects for insert
  to anon
  with check (bucket_id = 'quote-photos' and private.can_upload_quote_photo(name));

-- 규칙 H: 디자이너는 자기 스튜디오 사진 파일만 열 수 있다 (규칙 F를 따라가요)
create policy "디자이너는 자기 스튜디오 사진 파일만 열 수 있다"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'quote-photos'
    and exists (select 1 from public.quote_photos p where p.path = objects.name)
  );

commit;
