# NexLead

Encontra comércios locais **sem site** (Google Places) e gera um site com IA (Claude) para oferecer a eles.

## Rodar no computador

1. Copie `.env.example` para `.env.local` e preencha as chaves (veja os comentários no arquivo).
2. Rode os arquivos de `supabase/migrations/` em ordem no **SQL Editor** do Supabase.
3. No terminal:

```
npm install
npm run dev
```

Abra http://localhost:3000

## Comandos

- `npm run dev`: roda no computador
- `npm run build`: gera a versão de produção
- `npm run lint`: procura problemas no código

Mais detalhes (regras, estrutura e roadmap) em [CLAUDE.md](CLAUDE.md).
