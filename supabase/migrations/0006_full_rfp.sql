-- 의뢰서를 자르지 않고 그대로 저장해요 (docs/decisions.md D29)
-- 견적 한 건의 답변 크기 한도를 20,000 → 60,000바이트로 늘려요.
-- 한글은 한 글자에 3바이트라서, 의뢰서 10,000자는 약 30,000바이트예요. 이미 저장된 견적은 바뀌지 않아요.
begin;
alter table public.quotes drop constraint quotes_answers_check;
alter table public.quotes add constraint quotes_answers_check check (pg_column_size(answers) < 60000);
commit;
