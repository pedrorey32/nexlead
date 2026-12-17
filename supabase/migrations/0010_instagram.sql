-- =====================================================================
-- NexLead — Clientes pelo print do Instagram
-- ---------------------------------------------------------------------
-- COMO USAR: copie TODO este arquivo, cole no Supabase em
-- "SQL Editor" > "New query" e clique em "Run".
-- Pode rodar mais de uma vez sem problema.
--
-- O que faz:
--  - Guarda no cliente o que a IA leu no print (bio, serviços e cor).
--    O print em si NÃO é guardado.
--  - Limita as leituras de print por dia (elas não gastam crédito, então
--    o limite evita abuso).
-- =====================================================================

-- 1) Dados lidos do perfil do Instagram -----------------------------------
alter table public.leads add column if not exists perfil_instagram jsonb;

alter table public.leads drop constraint if exists leads_perfil_instagram_tamanho;
alter table public.leads add constraint leads_perfil_instagram_tamanho
  check (perfil_instagram is null or octet_length(perfil_instagram::text) <= 8000);

-- 2) Contador de leituras por dia ------------------------------------------
create table if not exists public.leituras_print (
  usuario_id uuid not null references auth.users (id) on delete cascade,
  dia date not null,
  total integer not null default 0,
  primary key (usuario_id, dia)
);

-- RLS ligado e SEM políticas: ninguém acessa direto, só a função abaixo.
alter table public.leituras_print enable row level security;
revoke all on public.leituras_print from anon, authenticated;
grant select, insert, update, delete on public.leituras_print to service_role;

-- Conta +1 leitura hoje. Devolve false se passou do limite do dia.
create or replace function public.registrar_leitura_print()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  limite constant integer := 40; -- leituras de print por dia, por usuário
  hoje constant date := (now() at time zone 'America/Sao_Paulo')::date;
  contagem integer;
begin
  if not exists (
    select 1 from public.perfis
     where id = (select auth.uid()) and plano in ('mensal', 'vitalicio')
  ) then
    raise exception 'sem_plano';
  end if;

  insert into public.leituras_print as l (usuario_id, dia, total)
  values ((select auth.uid()), hoje, 1)
  on conflict (usuario_id, dia) do update set total = l.total + 1
    where l.total < limite
  returning l.total into contagem;

  return contagem is not null;
end;
$$;

revoke execute on function public.registrar_leitura_print() from public, anon;
grant execute on function public.registrar_leitura_print() to authenticated;
