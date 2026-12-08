// Cliente Supabase para usar NO SERVIDOR (Server Components, Server Actions
// e Route Handlers). Ele lê e grava a sessão do usuário nos cookies.
// Crie um cliente novo a cada requisição (não reaproveite entre usuários).
import "server-only";
import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { pegarConfigSupabase } from "./config";

export async function criarClienteServidor() {
  // Ler os cookies primeiro avisa o Next.js que a página depende do usuário
  // (por isso ela nunca é gerada como página estática no build).
  const cookieStore = await cookies();
  const { url, chave } = pegarConfigSupabase();

  return createServerClient(url, chave, {
    cookies: {
      // Lê todos os cookies da requisição.
      getAll() {
        return cookieStore.getAll();
      },
      // Grava os cookies da sessão (ex.: quando o login é renovado).
      setAll(cookiesParaGravar) {
        try {
          cookiesParaGravar.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Components não podem gravar cookies. Tudo bem:
          // o middleware já renova a sessão a cada requisição.
        }
      },
    },
  });
}

// Quem está logado, para as PÁGINAS (layout, painel, histórico...).
// É rápido: confere a assinatura digital do login aqui mesmo no servidor,
// sem ir até o Supabase (o projeto usa chaves ES256). O "cache" faz o layout
// e a página da mesma visita usarem a mesma resposta.
// Para ações importantes (gastar crédito, mudar senha, administração),
// continue usando supabase.auth.getUser(), que confere direto no Supabase.
export const obterUsuarioLogado = cache(async () => {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  // Formas de entrar usadas pela conta (ex.: ["email", "google"]).
  const provedores = claims.app_metadata?.providers;
  const metadados = (claims.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id: claims.sub,
    email: claims.email ?? null,
    provedores: Array.isArray(provedores) ? (provedores as string[]) : [],
    // Nome vindo do cadastro ou do Google (quando o perfil ainda não tem nome).
    nomeDoCadastro: String(metadados.full_name ?? metadados.name ?? metadados.nome ?? ""),
  };
});
