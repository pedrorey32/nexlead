-- =====================================================================
-- NexLead — Permissões de acesso às tabelas (projetos Supabase novos)
-- ---------------------------------------------------------------------
-- COMO USAR: copie TODO este arquivo, cole no Supabase em
-- "SQL Editor" > "New query" e clique em "Run".
--
-- Por quê: projetos Supabase criados recentemente NÃO liberam as tabelas
-- automaticamente para o site acessar (dá o erro "permission denied for
-- table"). Aqui liberamos SÓ o necessário. Quem pode ver/alterar CADA
-- LINHA continua sendo decidido pelas regras de segurança (RLS) dos
-- arquivos anteriores: cada usuário só mexe nos próprios dados.
--
-- Pode rodar mais de uma vez sem problema (também no projeto antigo).
-- =====================================================================

-- Visitantes sem login (anon): NENHUM acesso direto às tabelas.
-- (a página pública do site usa só a função site_publico, liberada no 0006)

-- Usuários logados (authenticated) ----------------------------------------
-- perfis: só ler. Alterar, só a coluna "nome" (liberada no 0001);
-- plano e créditos ninguém altera pelo navegador.
grant select on public.perfis to authenticated;

-- leads e sites: ler, criar, alterar e apagar os PRÓPRIOS (o RLS garante).
grant select, insert, update, delete on public.leads to authenticated;
grant select, insert, update, delete on public.sites to authenticated;

-- histórico de uso: só ler (quem escreve são as funções do banco).
grant select on public.uso_creditos to authenticated;

-- Servidor do NexLead com a chave secreta (service_role) ------------------
-- Usado pela Administração e para devolver créditos.
grant select, insert, update, delete on public.perfis, public.leads, public.sites, public.uso_creditos
  to service_role;
