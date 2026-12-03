-- =====================================================================
-- NexLead — Acesso somente por assinatura (sem plano grátis)
-- ---------------------------------------------------------------------
-- COMO USAR: copie TODO este arquivo, cole no Supabase em
-- "SQL Editor" > "New query" e clique em "Run".
--
-- O que muda:
--  - Não existe mais o plano "gratis". Quem cria conta começa como
--    "inativo", com 0 créditos, e só usa o NexLead depois de assinar.
--  - Contas que estavam no plano "gratis" passam para "inativo".
--  - A função que gasta créditos passa a exigir um plano ativo.
-- =====================================================================

-- 1) Novos valores possíveis para o plano -------------------------------
alter table public.perfis drop constraint if exists perfis_plano_check;

update public.perfis
   set plano = 'inativo', creditos_busca = 0, creditos_site = 0
 where plano = 'gratis';

alter table public.perfis
  add constraint perfis_plano_check
  check (plano in ('inativo', 'mensal', 'vitalicio'));

-- 2) Quem se cadastra começa sem plano e sem créditos --------------------
alter table public.perfis alter column plano set default 'inativo';
alter table public.perfis alter column creditos_busca set default 0;
alter table public.perfis alter column creditos_site set default 0;

-- 3) Só gasta crédito quem tem plano ativo ------------------------------
create or replace function public.consumir_credito(tipo_credito text)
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

  return restantes;
end;
$$;

revoke execute on function public.consumir_credito(text) from public, anon;
grant execute on function public.consumir_credito(text) to authenticated;
