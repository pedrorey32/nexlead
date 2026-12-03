-- =====================================================================
-- SÓ PARA TESTES (enquanto os pagamentos da Fase 5 não estão prontos)
-- ---------------------------------------------------------------------
-- Ativa o plano Mensal na SUA conta, para você conseguir testar o painel.
-- 1) Troque o e-mail abaixo pelo e-mail da sua conta no NexLead.
-- 2) Cole no Supabase em "SQL Editor" > "New query" e clique em "Run".
-- 3) Recarregue o painel.
-- =====================================================================

update public.perfis
   set plano = 'mensal',
       creditos_busca = 200,
       creditos_site = 30
 where email = 'SEU-EMAIL-AQUI@exemplo.com';

-- Para voltar a conta para "sem assinatura", rode:
-- update public.perfis set plano = 'inativo', creditos_busca = 0, creditos_site = 0
--  where email = 'SEU-EMAIL-AQUI@exemplo.com';
