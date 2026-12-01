-- =====================================================================
-- NexLead — Fase 1: tabela "perfis"
-- ---------------------------------------------------------------------
-- COMO USAR: copie TODO este arquivo, cole no Supabase em
-- "SQL Editor" > "New query" e clique em "Run".
--
-- Cada usuário cadastrado ganha automaticamente uma linha aqui com o
-- plano e os créditos dele.
-- =====================================================================

-- 1) A tabela --------------------------------------------------------
create table if not exists public.perfis (
  -- Mesmo id do usuário no sistema de login. Se a conta for apagada, o perfil também é.
  id uuid primary key references auth.users (id) on delete cascade,
  nome text,
  email text,
  -- Plano atual: gratis, mensal ou vitalicio.
  plano text not null default 'gratis'
    check (plano in ('gratis', 'mensal', 'vitalicio')),
  -- Créditos (nunca podem ficar negativos).
  creditos_busca integer not null default 5 check (creditos_busca >= 0),
  creditos_site integer not null default 2 check (creditos_site >= 0),
  -- Data em que os créditos do plano serão renovados (usado na Fase 5).
  renova_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

comment on table public.perfis is 'Dados de cada usuário do NexLead: plano e créditos.';

-- 2) Segurança (RLS) ---------------------------------------------------
-- Com o RLS ligado, ninguém acessa nada a não ser que uma regra permita.
alter table public.perfis enable row level security;

-- Cada usuário pode VER apenas o próprio perfil.
drop policy if exists "Usuário vê o próprio perfil" on public.perfis;
create policy "Usuário vê o próprio perfil"
  on public.perfis for select
  to authenticated
  using ((select auth.uid()) = id);

-- Cada usuário pode ALTERAR apenas o próprio perfil...
drop policy if exists "Usuário altera o próprio perfil" on public.perfis;
create policy "Usuário altera o próprio perfil"
  on public.perfis for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- ...e mesmo assim SÓ a coluna "nome". Plano e créditos só podem ser
-- mudados pelo servidor (chave service_role), nunca pelo navegador.
revoke update on public.perfis from authenticated, anon;
grant update (nome) on public.perfis to authenticated;

-- Não criamos regras de INSERT nem DELETE para usuários:
-- o perfil é criado pelo gatilho abaixo e apagado junto com a conta.

-- 3) Atualiza "atualizado_em" automaticamente ---------------------------
create or replace function public.marcar_atualizado_em()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

drop trigger if exists perfis_atualizado_em on public.perfis;
create trigger perfis_atualizado_em
  before update on public.perfis
  for each row execute function public.marcar_atualizado_em();

-- 4) Cria o perfil automaticamente quando alguém se cadastra -----------
create or replace function public.criar_perfil_novo_usuario()
returns trigger
language plpgsql
security definer   -- roda com permissão de administrador para poder inserir
set search_path = ''
as $$
begin
  insert into public.perfis (id, nome, email)
  values (
    new.id,
    -- "nome" vem do cadastro por e-mail; "full_name"/"name" vêm do Google.
    coalesce(
      new.raw_user_meta_data ->> 'nome',
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name'
    ),
    new.email
  );
  return new;
end;
$$;

drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.criar_perfil_novo_usuario();

-- 5) Cria perfil para usuários que já existiam antes deste SQL ---------
insert into public.perfis (id, nome, email)
select
  u.id,
  coalesce(
    u.raw_user_meta_data ->> 'nome',
    u.raw_user_meta_data ->> 'full_name',
    u.raw_user_meta_data ->> 'name'
  ),
  u.email
from auth.users u
on conflict (id) do nothing;
