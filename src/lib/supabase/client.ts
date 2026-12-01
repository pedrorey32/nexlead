// Cliente Supabase para usar NO NAVEGADOR (componentes com "use client").
// Usado nos formulários de login, cadastro e recuperação de senha.
import { createBrowserClient } from "@supabase/ssr";
import { pegarConfigSupabase } from "./config";

export function criarClienteNavegador() {
  const { url, chave } = pegarConfigSupabase();
  return createBrowserClient(url, chave);
}
