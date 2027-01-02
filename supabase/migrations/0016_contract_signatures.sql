-- 계약서 전자서명. 고객은 DB에 직접 접근하지 못하고, 서버가 비밀 키(service_role)로만 처리해요.
-- 디자이너는 자기 계약을 만들고 보고 취소만 해요. 서명된 계약은 누구도 고치거나 지우지 못해요.
begin;

create table public.contracts (
  id              uuid primary key default gen_random_uuid(), -- 서명 링크에 쓰는 긴 번호
  quote_id        uuid not null references public.quotes (id),
  studio_slug     text not null references public.studios (slug),
  content         jsonb not null check (pg_column_size(content) < 200000), -- 서명 당시의 계약서
  content_hash    text not null check (content_hash ~ '^[0-9a-f]{64}$'),
  client_name     text not null default '',
  client_email    text not null default '',
  studio_sign     text not null check (char_length(studio_sign) <= 200000 and studio_sign ~ '^data:image/png;base64,[A-Za-z0-9+/=]+$'),
  created_at      timestamptz not null default now(),
  expires_at      timestamptz not null default now() + interval '14 days',
  voided_at       timestamptz,
  signed_at       timestamptz,
  client_sign     text check (char_length(client_sign) <= 200000 and client_sign ~ '^data:image/png;base64,[A-Za-z0-9+/=]+$'),
  signer_name     text check (char_length(signer_name) between 1 and 50),
  signer_ip       text check (char_length(signer_ip) <= 60),
  signer_agent    text check (char_length(signer_agent) <= 300),
  code_hash       text,
  code_expires_at timestamptz,
  code_sent_at    timestamptz,
  codes_sent      smallint not null default 0,
  code_tries      smallint not null default 0
);
create index contracts_quote_idx on public.contracts (quote_id, created_at desc);
alter table public.contracts enable row level security;
revoke all on public.contracts from anon, authenticated;
grant select (id, quote_id, studio_slug, created_at, expires_at, voided_at, signed_at, signer_name, client_email) on public.contracts to authenticated;
grant insert (quote_id, studio_slug, content, content_hash, studio_sign) on public.contracts to authenticated;
grant update (voided_at) on public.contracts to authenticated;
grant select, update on public.contracts to service_role;

create policy "디자이너는 자기 스튜디오 계약만 볼 수 있다"
  on public.contracts for select to authenticated
  using (exists (select 1 from public.studios s where s.slug = contracts.studio_slug and s.owner_id = (select auth.uid())));
create policy "디자이너는 자기 스튜디오 견적으로만 계약을 만들 수 있다"
  on public.contracts for insert to authenticated
  with check (exists (
    select 1 from public.studios s join public.quotes q on q.studio_slug = s.slug
    where s.slug = contracts.studio_slug and q.id = contracts.quote_id and s.owner_id = (select auth.uid())
  ));
create policy "디자이너는 자기 스튜디오 계약만 취소할 수 있다"
  on public.contracts for update to authenticated
  using (exists (select 1 from public.studios s where s.slug = contracts.studio_slug and s.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.studios s where s.slug = contracts.studio_slug and s.owner_id = (select auth.uid())));

create schema if not exists private;

-- 고객 이름과 이메일은 견적에 적힌 것을 써요. 보낸 쪽이 바꾸지 못해요
create function private.fill_contract_client()
returns trigger language plpgsql set search_path = ''
as $$
begin
  select q.client_name, q.client_email into new.client_name, new.client_email
    from public.quotes q where q.id = new.quote_id;
  return new;
end;
$$;
create trigger fill_contract_client_on_insert before insert on public.contracts
  for each row execute function private.fill_contract_client();

create function private.lock_contract()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if old.signed_at is not null then
    raise exception 'signed contract is locked';
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  if (new.quote_id, new.studio_slug, new.content, new.content_hash, new.client_email, new.studio_sign, new.created_at)
    is distinct from (old.quote_id, old.studio_slug, old.content, old.content_hash, old.client_email, old.studio_sign, old.created_at) then
    raise exception 'contract content is locked';
  end if;
  return new;
end;
$$;
create trigger lock_contract before update or delete on public.contracts
  for each row execute function private.lock_contract();

-- 인증번호 새로 만들기: 1분에 한 번, 계약마다 모두 10번
create function public.contract_new_code(p_id uuid, p_hash text)
returns text language plpgsql set search_path = ''
as $$
declare c public.contracts;
begin
  select * into c from public.contracts where id = p_id for update;
  if not found or c.signed_at is not null or c.voided_at is not null or c.expires_at < now() then return 'closed'; end if;
  if c.codes_sent >= 10 then return 'limit'; end if;
  if c.code_sent_at > now() - interval '1 minute' then return 'wait'; end if;
  update public.contracts set code_hash = p_hash, code_expires_at = now() + interval '10 minutes',
    code_sent_at = now(), codes_sent = codes_sent + 1, code_tries = 0 where id = p_id;
  return 'ok';
end;
$$;

-- 인증번호가 맞으면 서명해요. 번호 하나로 5번까지만 시도할 수 있어요
create function public.contract_sign(p_id uuid, p_hash text, p_name text, p_sign text, p_ip text, p_agent text)
returns text language plpgsql set search_path = ''
as $$
declare c public.contracts;
begin
  select * into c from public.contracts where id = p_id for update;
  if not found or c.signed_at is not null or c.voided_at is not null or c.expires_at < now() then return 'closed'; end if;
  if c.code_hash is null or c.code_expires_at < now() or c.code_tries >= 5 then return 'expired'; end if;
  if c.code_hash is distinct from p_hash then
    update public.contracts set code_tries = code_tries + 1 where id = p_id;
    return 'wrong';
  end if;
  update public.contracts set signed_at = now(), client_sign = p_sign, signer_name = p_name,
    signer_ip = left(p_ip, 60), signer_agent = left(p_agent, 300), code_hash = null where id = p_id;
  return 'ok';
end;
$$;

revoke all on function public.contract_new_code(uuid, text) from public, anon, authenticated;
revoke all on function public.contract_sign(uuid, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.contract_new_code(uuid, text) to service_role;
grant execute on function public.contract_sign(uuid, text, text, text, text, text) to service_role;

commit;
notify pgrst, 'reload schema';
select '성공! 전자서명 표를 만들었어요' as "결과";
