-- 레퍼런스에 PDF도 받기
-- 0003_quote_photos.sql 을 실행한 뒤에, Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 을 눌러요.

begin;

-- 1) 파일 종류 칸. 이미 있는 사진은 모두 jpg 예요.
alter table public.quote_photos
  add column kind text not null default 'jpg' check (kind in ('jpg', 'pdf'));

grant insert (kind) on public.quote_photos to anon;

-- 2) 보관함 안의 위치를 종류에 맞게 다시 만들어요 (사진의 위치는 그대로예요).
-- 규칙 H가 이 칸을 쓰고 있어서, 잠깐 내렸다가 똑같이 다시 만들어요.
drop policy "디자이너는 자기 스튜디오 사진 파일만 열 수 있다" on storage.objects;

alter table public.quote_photos drop column path;
alter table public.quote_photos
  add column path text not null unique
  generated always as (quote_id::text || '/' || position::text || '.' || kind) stored;

create policy "디자이너는 자기 스튜디오 사진 파일만 열 수 있다"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'quote-photos'
    and exists (select 1 from public.quote_photos p where p.path = objects.name)
  );

-- 3) 보관함: PDF도 받고, 한 파일에 20MB까지
update storage.buckets
set file_size_limit = 20971520,
    allowed_mime_types = array['image/jpeg', 'application/pdf']
where id = 'quote-photos';

commit;
