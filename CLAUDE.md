# NexLead

SaaS que encontra **leads de comércios locais que NÃO têm site** (vários nichos: barbearias, padarias, oficinas, clínicas etc.) usando a Google Places API. Para cada lead mostra telefone, endereço, avaliação e horários de funcionamento, e tem um botão que **gera um site com IA (API do Claude)** para o usuário oferecer àquele comércio.

**Público:** iniciantes que querem entrar no mercado digital vendendo sites para pequenos negócios.

**Monetização:** assinatura mensal ou plano vitalício, ambos com **limite de créditos** (ex.: buscas e gerações de site consomem créditos). **Não existe plano grátis**: quem cria conta fica com `plano = 'inativo'` e 0 créditos, e o `/painel` mostra só a tela de assinatura (`TelaAssinatura`) até o plano ser `mensal` ou `vitalicio`. Preços e créditos ficam em `src/config/planos.ts` (`temPlanoAtivo()` decide o acesso; a API e a função SQL `consumir_credito` também exigem plano ativo).

**Visual:** tema **escuro** por padrão (classe `dark` no `<html>`), cor da marca **azul**. Cores em `src/app/globals.css` (bloco `.dark`). Evite cores fixas claras (ex.: `bg-amber-100`); prefira tokens (`bg-primary/15`, `text-success`) ou cores com transparência (`bg-amber-500/15 text-amber-400`).

## Sobre o dono do projeto

O dono tem pouca experiência com programação. Sempre:
- Explique o que está fazendo em português simples.
- Avise claramente quando ele precisar fazer algo manualmente (criar conta, copiar chave, clicar em painel etc.), com o passo a passo.

## Stack

- **Next.js 15** (App Router, TypeScript, pasta `src/`)
- **Tailwind CSS v4** + **shadcn/ui** (componentes em `src/components/ui`)
- **Supabase**: autenticação + banco Postgres (`@supabase/supabase-js`, `@supabase/ssr`). O projeto usa chaves JWT ES256, então o login pode ser conferido localmente: **middleware e páginas (Server Components) usam `getClaims()` / `obterUsuarioLogado()`** (`src/lib/supabase/server.ts`, sem ida ao Supabase); **Route Handlers e Server Actions que gastam crédito ou mudam dados sensíveis (e a Administração) usam `supabase.auth.getUser()`**. Nas páginas, faça as consultas independentes em paralelo (`Promise.all`).
- **Stripe**: assinaturas e pagamento único (`stripe`)
- **Anthropic SDK** (`@anthropic-ai/sdk`): geração de sites com Claude
- **Google Places API (New)**: busca de comércios
- **Deploy**: Vercel

## Regras

1. **Código simples e comentado.** Prefira soluções diretas a abstrações. Comente em pt-BR o que cada parte faz.
2. **Nunca expor chaves de API no frontend.** Chaves secretas (`GOOGLE_PLACES_API_KEY`, `ANTHROPIC_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`) só podem ser lidas em código de servidor (Route Handlers, Server Actions, Server Components). Nunca use prefixo `NEXT_PUBLIC_` em segredos. Arquivos que usam segredos devem importar `server-only`.
3. **Tudo em pt-BR**: textos da interface, mensagens de erro, comentários e nomes de rotas visíveis ao usuário. **Na interface, nunca use a palavra "lead"**: o público é iniciante, então use "cliente(s)" (ex.: "Meus clientes", "Buscar clientes", "Cliente quente"). No código interno (variáveis, tabela `leads`, rota `/painel/leads`) o nome "lead" continua.
4. **Créditos são verificados no servidor**, nunca confiando no navegador.
5. Ative **RLS (Row Level Security)** em todas as tabelas do Supabase. **Toda tabela nova precisa também de `GRANT` explícito** para `authenticated`/`service_role` (projetos Supabase novos não liberam tabelas automaticamente; veja `0009_permissoes_api.sql`). Nunca dê acesso direto a tabelas para `anon`.
6. Nunca commitar `.env.local`. Toda variável nova deve ser adicionada ao `.env.example` com comentário.
7. Rode `npm run lint` e `npm run build` antes de considerar uma tarefa pronta.

## Comandos

- `npm run dev` — roda localmente em http://localhost:3000
- `npm run build` — gera a versão de produção (verifica erros de tipo)
- `npm run lint` — verifica problemas no código
- `npx shadcn@latest add <componente>` — adiciona componente do shadcn/ui

## Roadmap

- **Fase 0 — Fundação** ✅: projeto Next.js, Tailwind, shadcn/ui, dependências, `.env.example`, git.
- **Fase 1 — Autenticação** ✅ (código pronto; SQL em `supabase/migrations/0001_perfis.sql`): Supabase Auth (cadastro, login, recuperar senha), clientes Supabase para navegador e servidor, middleware protegendo `/painel`, tabela `perfis`.
- **Fase 2 — Busca de leads** ✅ (código pronto; SQL em `supabase/migrations/0002_creditos.sql`; 1 crédito = 1 página do Google (até 20 lugares), botão "Carregar mais 20" usa a próxima página (máx. 60 por busca); crédito só é descontado após busca bem-sucedida via função `consumir_credito`): formulário (nicho + cidade), Route Handler chamando Google Places Text Search, filtrar resultados **sem `websiteUri`**, exibir telefone, endereço, avaliação e horários (`regularOpeningHours`). Usar field mask para pagar só pelos campos necessários.
- **Fase 3 — Leads salvos** ✅ (código pronto; SQL em `supabase/migrations/0004_leads.sql`; Kanban em `/painel/leads`, server actions em `src/app/painel/leads/actions.ts`, tipos/CSV em `src/lib/leads.ts`; ⚠️ pendente decidir: termos do Google limitam guardar dados do Places além do `place_id`): salvar leads no banco, lista com status (novo, contatado, fechado), anotações, link para WhatsApp.
- **Clientes pelo print do Instagram** ✅ (SQL `0010_instagram.sql`; botão "Adicionar pelo Instagram" em `/painel/leads` (`cliente-instagram.tsx`) → rota `/api/leads/print` → `src/lib/ler-print.ts` (Claude lê a imagem com saída em JSON) → o assinante confere e salva em `leads.perfil_instagram`; não gasta crédito, limite de 40 por dia; o print não é guardado). ⚠️ NÃO coletar dados do Instagram por link/robô: a Meta proíbe e o link não traz a bio.
- **Fase 4 — Geração de site com IA** ⏳ (código pronto; SQL em `supabase/migrations/0005_sites.sql`; rota `/api/sites/gerar`, gerador em `src/lib/gerador-site/` (`ia.ts` = Claude Haiku 5.5 com esforço "low", gerando só uma PRÉVIA curta (cabeçalho, topo, 4 serviços, informações; ~R$ 0,03 a 0,05 e 30 a 50 s; decisão do dono em 17/12/2026 para cortar custo, antes era site completo de ~R$ 0,12), com um briefing de design detalhado (SEM emojis; ícones SVG em `icones.ts`; assinante escolhe 1 de 4 estilos antes de gerar (janela em `botao-gerar-site.tsx`, nomes/miniaturas em `estilos.ts` + `public/estilos/`, instruções de layout em `esqueletos.ts`); trava de 120 s para devolver o crédito antes do limite de 150 s da rota; horários agrupados por código em `agruparHorarios` porque a IA errava ao resumir; não trocar o modelo sem o dono pedir), `modelo-demonstracao.ts` = modelo sem IA usado no `npm run dev` enquanto não há `ANTHROPIC_API_KEY`); páginas `/painel/sites`; crédito descontado ANTES de gerar e devolvido via `devolver_credito_site` (precisa de `SUPABASE_SERVICE_ROLE_KEY`) se falhar; preview em `<iframe sandbox>` sem `allow-same-origin`; falta testar com a chave real): botão "Gerar site" chama o Claude no servidor com os dados do comércio, salva o HTML gerado, pré-visualização e download. **Editor MANUAL (sem IA)** — botão "Editar site" (SQL `0008_editor_manual.sql`): `src/lib/editor-site.ts` injeta um script no iframe (designMode para editar textos, troca de cores hex no CSS, trocar/inserir fotos) que conversa com `editor-site.tsx` por postMessage (conferindo a origem) e devolve o HTML limpo ao salvar (`salvarEdicao`); versão anterior em `html_anterior` ("Desfazer última edição"); fotos via `/api/sites/foto` → bucket público `fotos-sites/<id do usuário>/` (reduzidas no navegador para 1600 px em `src/lib/reduzir-foto.ts`). ⚠️ O usuário NÃO quer IA para alterar sites: edição é manual.
- **Fase 5 — Pagamentos e créditos**: planos no Stripe (mensal e vitalício), Checkout, webhook atualizando plano/créditos no Supabase, desconto de créditos por busca/geração, portal do cliente.
- **Fase 6 — Landing page e deploy**: página de vendas, página de preços, termos/privacidade, deploy na Vercel com variáveis de ambiente e webhook de produção. ⏳ Termos (`/termos`) e Privacidade (`/privacidade`) prontos; `src/config/empresa.ts` preenchido (e-mail contato.nexlead@gmail.com, foro Santo André/SP; sem CNPJ/MEI por enquanto — razão social e documento vazios somem do texto). ⚠️ Pedir revisão de um advogado antes de lançar.
- **Fase 7 — Melhorias**: ✅ Tutorial de entrega (`/painel/guia/publicar`: Netlify grátis + domínio no Registro.br; link no Guia e no botão "Como colocar no ar" do site). 💡 Versão 2: botão "Publicar site" no próprio NexLead (hospedagem + domínio do cliente). exportar leads (CSV), modelos de mensagem de abordagem, histórico de uso, painel administrativo. ✅ Histórico de uso (`/painel/historico`; SQL em `supabase/migrations/0007_historico_uso.sql`: tabela `uso_creditos` só de leitura para o usuário, gravada por `consumir_credito(tipo, descricao)` e `devolver_credito_site(usuario, descricao)`). ✅ Painel do administrador (`/painel/admin`; só e-mails em `ADMIN_EMAILS` (`src/lib/admin.ts`), outros veem 404; usa `SUPABASE_SERVICE_ROLE_KEY`; números + lista de usuários com edição de plano/créditos — é como ativar clientes manualmente até a Fase 5).
