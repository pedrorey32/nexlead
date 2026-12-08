-- =====================================================================
-- NexLead — Editor manual dos sites (textos, cores e fotos)
-- ---------------------------------------------------------------------
-- COMO USAR: copie TODO este arquivo, cole no Supabase em
-- "SQL Editor" > "New query" e clique em "Run".
--
-- O que faz:
--  1. Sites ganham "html_anterior": a versão de antes da última edição
--     (para o botão "Desfazer última edição").
--  2. Cria a pasta "fotos-sites" no Storage, para as fotos dos
--     estabelecimentos que o usuário coloca no site.
-- =====================================================================

-- 1) Versão anterior do site ---------------------------------------------
alter table public.sites
  add column if not exists html_anterior text
    check (html_anterior is null or char_length(html_anterior) between 100 and 600000);

-- 2) Pasta de fotos (Storage) ------------------------------------------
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
