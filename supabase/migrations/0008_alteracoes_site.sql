-- =====================================================================
-- NexLead — "Fazer alterações" nos sites gerados (com IA) + fotos
-- ---------------------------------------------------------------------
-- COMO USAR: copie TODO este arquivo, cole no Supabase em
-- "SQL Editor" > "New query" e clique em "Run".
--
-- O que faz:
--  1. Sites ganham "alteracoes_usadas" (contador) e "html_anterior"
--     (a versão de antes da última alteração, para o botão Desfazer).
--  2. O usuário NÃO consegue mudar o contador sozinho (só as funções abaixo).
--  3. Função usar_alteracao_site: 3 alterações grátis por site; da 4ª em
--     diante, gasta 1 crédito de site (e anota no Histórico de uso).
--  4. Função devolver_alteracao_site: desfaz a cobrança se a IA falhar
--     (só o servidor, com a chave secreta, pode chamar).
--  5. Pasta "fotos-sites" no Storage para as fotos dos estabelecimentos.
-- =====================================================================

-- 1) Novas colunas -------------------------------------------------------
alter table public.sites
  add column if not exists alteracoes_usadas integer not null default 0
    check (alteracoes_usadas >= 0);

alter table public.sites
  add column if not exists html_anterior text
    check (html_anterior is null or char_length(html_anterior) between 100 and 600000);

-- 2) O usuário só pode editar estas colunas dos próprios sites -----------
-- (assim ninguém "zera" o contador de alterações pelo navegador)
revoke update on public.sites from authenticated, anon;
grant update (nome_comercio, html, html_anterior, link_publico) on public.sites to authenticated;

-- Novo tipo no Histórico de uso: alteração paga com crédito.
alter table public.uso_creditos drop constraint if exists uso_creditos_tipo_check;
alter table public.uso_creditos
  add constraint uso_creditos_tipo_check
  check (tipo in ('busca', 'site', 'devolucao_site', 'alteracao_site'));

-- 3) Usar uma alteração --------------------------------------------------
-- Devolve 'gratis' (dentro das 3 grátis) ou 'credito' (gastou 1 crédito de site).
create or replace function public.usar_alteracao_site(id_site uuid, descricao text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  dono uuid;
  usadas integer;
begin
  if (select auth.uid()) is null then
    raise exception 'nao_autenticado';
  end if;

  -- "for update" trava a linha: dois pedidos ao mesmo tempo não usam a mesma alteração grátis.
  select usuario_id, alteracoes_usadas into dono, usadas
    from public.sites
   where id = id_site
     for update;

  if dono is null or dono <> (select auth.uid()) then
    raise exception 'site_nao_encontrado';
  end if;

  if usadas < 3 then
    update public.sites set alteracoes_usadas = alteracoes_usadas + 1 where id = id_site;
    return 'gratis';
  end if;

  -- Já usou as 3 grátis: gasta 1 crédito de site (precisa de plano ativo).
  update public.perfis
     set creditos_site = creditos_site - 1
   where id = (select auth.uid())
     and plano in ('mensal', 'vitalicio')
     and creditos_site > 0;
  if not found then
    raise exception 'sem_creditos';
  end if;

  update public.sites set alteracoes_usadas = alteracoes_usadas + 1 where id = id_site;

  insert into public.uso_creditos (usuario_id, tipo, descricao)
  values ((select auth.uid()), 'alteracao_site', left(descricao, 200));

  return 'credito';
end;
$$;

revoke execute on function public.usar_alteracao_site(uuid, text) from public, anon;
grant execute on function public.usar_alteracao_site(uuid, text) to authenticated;

-- 4) Devolver uma alteração (quando a IA falha) --------------------------
create or replace function public.devolver_alteracao_site(
  id_site uuid,
  usuario uuid,
  era_credito boolean,
  descricao text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.sites
     set alteracoes_usadas = greatest(alteracoes_usadas - 1, 0)
   where id = id_site and usuario_id = usuario;

  if era_credito then
    update public.perfis set creditos_site = creditos_site + 1 where id = usuario;
    insert into public.uso_creditos (usuario_id, tipo, descricao)
    values (usuario, 'devolucao_site', left(descricao, 200));
  end if;
end;
$$;

-- Só o servidor (chave secreta service_role) pode devolver.
revoke execute on function public.devolver_alteracao_site(uuid, uuid, boolean, text)
  from public, anon, authenticated;
grant execute on function public.devolver_alteracao_site(uuid, uuid, boolean, text) to service_role;

-- 5) Pasta de fotos (Storage) ------------------------------------------
-- Pública para LEITURA (as fotos aparecem no site enviado ao comércio).
-- Até 3 MB por foto, só JPG, PNG ou WEBP.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos-sites', 'fotos-sites', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Cada usuário só envia/apaga fotos dentro da própria pasta (o nome da pasta é o id dele).
drop policy if exists "fotos-sites: enviar na própria pasta" on storage.objects;
create policy "fotos-sites: enviar na própria pasta"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'fotos-sites'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "fotos-sites: apagar as próprias" on storage.objects;
create policy "fotos-sites: apagar as próprias"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'fotos-sites'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
