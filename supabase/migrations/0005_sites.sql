-- =====================================================================
-- Fase 4 — Sites gerados
-- ---------------------------------------------------------------------
-- Guarda o HTML de cada site criado para um lead (com IA ou, enquanto a
-- chave da Anthropic não está configurada, pelo modelo de demonstração).
-- Como rodar: Supabase > SQL Editor > New query > cole tudo > Run.
-- =====================================================================

create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  -- Dono do site (preenchido automaticamente com o usuário logado).
  usuario_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Lead para quem o site foi feito (se o lead for excluído, o site continua).
  lead_id uuid references public.leads (id) on delete set null,
  -- Nome do comércio (copiado do lead, para a lista continuar legível).
  nome_comercio text not null check (char_length(nome_comercio) between 1 and 120),
  -- "ia" = gerado pelo Claude | "demonstracao" = modelo pronto (sem IA)
  origem text not null default 'ia' check (origem in ('ia', 'demonstracao')),
  -- O site completo (um arquivo HTML). Limite de ~600 KB por site.
  html text not null check (char_length(html) between 100 and 600000),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- Deixa rápida a lista "meus sites, do mais novo para o mais antigo".
create index if not exists sites_usuario_criado_idx
  on public.sites (usuario_id, criado_em desc);
create index if not exists sites_lead_idx on public.sites (lead_id);

-- ---------- Segurança (RLS): cada um só vê e mexe nos próprios sites ----------
alter table public.sites enable row level security;

drop policy if exists "Ver os próprios sites" on public.sites;
create policy "Ver os próprios sites"
  on public.sites for select
  to authenticated
  using ((select auth.uid()) = usuario_id);

drop policy if exists "Criar os próprios sites" on public.sites;
create policy "Criar os próprios sites"
  on public.sites for insert
  to authenticated
  with check ((select auth.uid()) = usuario_id);

drop policy if exists "Editar os próprios sites" on public.sites;
create policy "Editar os próprios sites"
  on public.sites for update
  to authenticated
  using ((select auth.uid()) = usuario_id)
  with check ((select auth.uid()) = usuario_id);

drop policy if exists "Excluir os próprios sites" on public.sites;
create policy "Excluir os próprios sites"
  on public.sites for delete
  to authenticated
  using ((select auth.uid()) = usuario_id);

-- Atualiza "atualizado_em" sozinho (função criada no 0001_perfis.sql).
drop trigger if exists sites_marcar_atualizado_em on public.sites;
create trigger sites_marcar_atualizado_em
  before update on public.sites
  for each row execute function public.marcar_atualizado_em();

-- ---------- Devolver crédito de site quando a geração falha ----------
-- O crédito é descontado ANTES de gerar (assim ninguém gera vários sites ao
-- mesmo tempo com um crédito só). Se a IA falhar, o servidor devolve o
-- crédito com esta função. Ela só pode ser chamada com a chave secreta do
-- servidor (service_role): o usuário NÃO consegue chamá-la pelo navegador.
create or replace function public.devolver_credito_site(usuario uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.perfis
     set creditos_site = creditos_site + 1
   where id = usuario;
end;
$$;

revoke execute on function public.devolver_credito_site(uuid) from public, anon, authenticated;
grant execute on function public.devolver_credito_site(uuid) to service_role;
