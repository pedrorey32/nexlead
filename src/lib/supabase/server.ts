// Cliente Supabase para usar NO SERVIDOR (Server Components, Server Actions
// e Route Handlers). Ele lê e grava a sessão do usuário nos cookies.
// Crie um cliente novo a cada requisição (não reaproveite entre usuários).
import "server-only";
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
