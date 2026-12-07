-- =====================================================================
-- NexLead — Histórico de uso dos créditos
-- ---------------------------------------------------------------------
-- COMO USAR: copie TODO este arquivo, cole no Supabase em
-- "SQL Editor" > "New query" e clique em "Run".
--
-- O que faz:
--  - Cria a tabela "uso_creditos": uma linha para cada crédito gasto
--    (busca ou site) ou devolvido (quando a geração do site falha).
--  - As funções que gastam/devolvem créditos passam a anotar nessa tabela.
--  - O usuário só consegue LER o próprio histórico. Ninguém consegue
--    escrever direto nela: só as funções abaixo.
-- =====================================================================

-- 1) Tabela do histórico ------------------------------------------------
create table if not exists public.uso_creditos (
  id bigint generated always as identity primary key,
  usuario_id uuid not null references auth.users (id) on delete cascade,
  -- busca = 1 crédito de busca gasto
  -- site = 1 crédito de site gasto
  -- devolucao_site = 1 crédito de site devolvido (a geração falhou)
  tipo text not null check (tipo in ('busca', 'site', 'devolucao_site')),
  descricao text check (char_length(descricao) <= 200),
  criado_em timestamptz not null default now()
);

create index if not exists uso_creditos_usuario_data_idx
  on public.uso_creditos (usuario_id, criado_em desc);

alter table public.uso_creditos enable row level security;

-- Cada um vê só o próprio histórico. Não há política de insert/update/delete:
-- só as funções "security definer" abaixo conseguem escrever.
drop policy if exists "uso_creditos: ver o próprio" on public.uso_creditos;
create policy "uso_creditos: ver o próprio"
  on public.uso_creditos for select
  to authenticated
  using ((select auth.uid()) = usuario_id);

-- 2) Gastar crédito agora também anota no histórico ---------------------
-- (a função ganha um 2º parâmetro opcional: a descrição, ex.: "Barbearia em Santos")
drop function if exists public.consumir_credito(text);

create or replace function public.consumir_credito(tipo_credito text, descricao text default null)
returns integer   -- devolve quantos créditos sobraram
language plpgsql
security definer
set search_path = ''
as $$
declare
  restantes integer;
begin
  if (select auth.uid()) is null then
    raise exception 'nao_autenticado';
  end if;

  if tipo_credito = 'busca' then
    update public.perfis
       set creditos_busca = creditos_busca - 1
     where id = (select auth.uid())
       and plano in ('mensal', 'vitalicio')
       and creditos_busca > 0
    returning creditos_busca into restantes;
  elsif tipo_credito = 'site' then
    update public.perfis
       set creditos_site = creditos_site - 1
     where id = (select auth.uid())
       and plano in ('mensal', 'vitalicio')
       and creditos_site > 0
    returning creditos_site into restantes;
  else
    raise exception 'tipo_invalido';
  end if;

  if restantes is null then
    raise exception 'sem_creditos';
  end if;

  insert into public.uso_creditos (usuario_id, tipo, descricao)
  values ((select auth.uid()), tipo_credito, left(descricao, 200));

  return restantes;
end;
$$;

revoke execute on function public.consumir_credito(text, text) from public, anon;
grant execute on function public.consumir_credito(text, text) to authenticated;

-- 3) Devolver crédito de site também anota no histórico ------------------
drop function if exists public.devolver_credito_site(uuid);

create or replace function public.devolver_credito_site(usuario uuid, descricao text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.perfis
     set creditos_site = creditos_site + 1
   where id = usuario;

  insert into public.uso_creditos (usuario_id, tipo, descricao)
  values (usuario, 'devolucao_site', left(descricao, 200));
end;
$$;

-- Só o servidor (chave secreta service_role) pode devolver créditos.
revoke execute on function public.devolver_credito_site(uuid, text) from public, anon, authenticated;
grant execute on function public.devolver_credito_site(uuid, text) to service_role;
