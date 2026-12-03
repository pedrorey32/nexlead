-- =====================================================================
-- NexLead — Fase 3: tabela "leads" (leads salvos / CRM)
-- ---------------------------------------------------------------------
-- COMO USAR: copie TODO este arquivo, cole no Supabase em
-- "SQL Editor" > "New query" e clique em "Run".
--
-- Cada lead pertence a um usuário. Ele pode vir da busca no Google
-- (origem = 'google', com place_id) ou ser adicionado à mão ('manual').
-- =====================================================================

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  -- Dono do lead. Preenchido automaticamente com o usuário logado.
  usuario_id uuid not null default auth.uid() references auth.users (id) on delete cascade,

  origem text not null default 'manual' check (origem in ('google', 'manual')),
  place_id text, -- id do comércio no Google (só para origem = 'google')

  -- Dados do comércio
  nome text not null check (char_length(nome) between 1 and 120),
  categoria text,
  telefone text,
  whatsapp text, -- só números, ex.: 5511999999999 (null se não for celular)
  endereco text,
  avaliacao numeric(2, 1),
  total_avaliacoes integer not null default 0,
  horarios text[] not null default '{}',
  link_maps text,
  rede_social_nome text,
  rede_social_url text,

  -- Funil de vendas (CRM)
  status text not null default 'novo'
    check (status in ('novo', 'contatado', 'negociando', 'fechado', 'perdido')),
  anotacoes text check (char_length(anotacoes) <= 5000),
  retorno_em date,               -- quando entrar em contato de novo
  valor_fechado numeric(10, 2),  -- quanto o cliente pagou (quando "fechado")

  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

comment on table public.leads is 'Leads salvos por cada usuário (CRM do NexLead).';

-- O mesmo comércio do Google não pode ser salvo duas vezes pelo mesmo usuário.
create unique index if not exists leads_usuario_place_unico
  on public.leads (usuario_id, place_id)
  where place_id is not null;

-- Deixa rápida a listagem dos leads de cada usuário.
create index if not exists leads_usuario_idx on public.leads (usuario_id, atualizado_em desc);

-- Segurança (RLS): cada usuário só vê e mexe nos PRÓPRIOS leads ----------
alter table public.leads enable row level security;

drop policy if exists "Usuário vê os próprios leads" on public.leads;
create policy "Usuário vê os próprios leads"
  on public.leads for select to authenticated
  using ((select auth.uid()) = usuario_id);

drop policy if exists "Usuário cria os próprios leads" on public.leads;
create policy "Usuário cria os próprios leads"
  on public.leads for insert to authenticated
  with check ((select auth.uid()) = usuario_id);

drop policy if exists "Usuário altera os próprios leads" on public.leads;
create policy "Usuário altera os próprios leads"
  on public.leads for update to authenticated
  using ((select auth.uid()) = usuario_id)
  with check ((select auth.uid()) = usuario_id);

drop policy if exists "Usuário apaga os próprios leads" on public.leads;
create policy "Usuário apaga os próprios leads"
  on public.leads for delete to authenticated
  using ((select auth.uid()) = usuario_id);

-- Atualiza "atualizado_em" sozinho (a função foi criada no 0001_perfis.sql)
drop trigger if exists leads_atualizado_em on public.leads;
create trigger leads_atualizado_em
  before update on public.leads
  for each row execute function public.marcar_atualizado_em();
