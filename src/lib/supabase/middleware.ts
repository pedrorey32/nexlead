// Função usada pelo middleware (src/middleware.ts).
// A cada página acessada ela:
//  1. renova a sessão do usuário (para o login não "cair" sozinho);
//  2. bloqueia páginas privadas para quem não está logado;
//  3. manda quem já está logado direto para o painel, se abrir /entrar ou /cadastro.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { pegarConfigSupabase, supabaseConfigurado } from "./config";

// Páginas que exigem login.
const ROTAS_PRIVADAS = ["/painel", "/redefinir-senha"];
// Páginas que não fazem sentido para quem já está logado.
const ROTAS_SO_VISITANTE = ["/entrar", "/cadastro"];

function comecaCom(caminho: string, rotas: string[]) {
  return rotas.some((rota) => caminho === rota || caminho.startsWith(`${rota}/`));
}

export async function atualizarSessao(request: NextRequest) {
  // Se o .env.local ainda não foi preenchido, deixa o site abrir normalmente.
  if (!supabaseConfigurado()) {
    return NextResponse.next({ request });
  }

  const { url, chave } = pegarConfigSupabase();
  let resposta = NextResponse.next({ request });

  const supabase = createServerClient(url, chave, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesParaGravar, cabecalhos) {
        cookiesParaGravar.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        resposta = NextResponse.next({ request });
        cookiesParaGravar.forEach(({ name, value, options }) =>
          resposta.cookies.set(name, value, options),
        );
        // Impede que a página com a sessão de um usuário fique em cache.
        Object.entries(cabecalhos ?? {}).forEach(([nome, valor]) =>
          resposta.headers.set(nome, valor),
        );
      },
    },
  });

  // getClaims() confere a assinatura digital do login aqui mesmo, sem ir até
  // o Supabase (rápido e seguro, pois o projeto usa chaves ES256). Se o login
  // estiver perto de vencer, ele também renova a sessão.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims?.sub ? data.claims : null;

  const caminho = request.nextUrl.pathname;

  // Visitante tentando abrir página privada -> vai para /entrar.
  if (!user && comecaCom(caminho, ROTAS_PRIVADAS)) {
    const destino = request.nextUrl.clone();
    destino.pathname = "/entrar";
    destino.search = "";
    destino.searchParams.set("voltar", caminho);
    return NextResponse.redirect(destino);
  }

  // Usuário logado abrindo /entrar ou /cadastro -> vai para o painel.
  if (user && comecaCom(caminho, ROTAS_SO_VISITANTE)) {
    const destino = request.nextUrl.clone();
    destino.pathname = "/painel";
    destino.search = "";
    return NextResponse.redirect(destino);
  }

  return resposta;
}
