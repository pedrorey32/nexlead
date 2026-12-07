-- =====================================================================
-- Link público do site gerado (para enviar ao comércio pelo WhatsApp)
-- ---------------------------------------------------------------------
-- Cada site pode ter um código secreto e aleatório (ex.: "k3Jd92xQaPz1").
-- Quem tem o link /s/CODIGO vê o site, sem precisar de conta.
-- Como rodar: Supabase > SQL Editor > New query > cole tudo > Run.
-- =====================================================================

-- null = site NÃO compartilhado (ninguém de fora consegue ver).
alter table public.sites
  add column if not exists link_publico text unique
    check (link_publico is null or link_publico ~ '^[A-Za-z0-9_-]{12,40}$');

-- Busca UM site pelo código do link. Só devolve se o código bater, então
-- ninguém consegue listar os sites compartilhados dos outros.
create or replace function public.site_publico(codigo text)
returns table (nome_comercio text, html text)
language sql
stable
security definer
set search_path = ''
as $$
  select s.nome_comercio, s.html
    from public.sites s
   where codigo is not null
     and s.link_publico = codigo
   limit 1;
$$;

-- Qualquer pessoa (inclusive sem login) pode abrir um link que recebeu.
grant execute on function public.site_publico(text) to anon, authenticated;
