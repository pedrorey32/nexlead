-- =====================================================================
-- NexLead — Fase 2: função que desconta créditos
-- ---------------------------------------------------------------------
-- COMO USAR: copie TODO este arquivo, cole no Supabase em
-- "SQL Editor" > "New query" e clique em "Run".
--
-- Por segurança o usuário NÃO pode alterar os próprios créditos
-- (veja 0001_perfis.sql). Esta função é a única forma de gastar um
-- crédito: ela só DIMINUI, nunca aumenta, e só mexe no perfil de quem
-- está logado.
-- =====================================================================

create or replace function public.consumir_credito(tipo_credito text)
returns integer   -- devolve quantos créditos sobraram
language plpgsql
security definer  -- roda com permissão de administrador para poder alterar o saldo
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
     where id = (select auth.uid()) and creditos_busca > 0
    returning creditos_busca into restantes;
  elsif tipo_credito = 'site' then
    update public.perfis
       set creditos_site = creditos_site - 1
     where id = (select auth.uid()) and creditos_site > 0
    returning creditos_site into restantes;
  else
    raise exception 'tipo_invalido';
  end if;

  -- Nenhuma linha alterada = o saldo já estava em zero.
  if restantes is null then
    raise exception 'sem_creditos';
  end if;

  return restantes;
end;
$$;

-- Só usuários logados podem chamar a função.
revoke execute on function public.consumir_credito(text) from public, anon;
grant execute on function public.consumir_credito(text) to authenticated;
