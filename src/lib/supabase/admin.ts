// Cliente Supabase "administrador": usa a chave SECRETA (service_role), que
// ignora as regras de segurança (RLS). Use SÓ no servidor e só para tarefas
// que o usuário não pode fazer sozinho (ex.: devolver um crédito).
import "server-only";
import { createClient } from "@supabase/supabase-js";

// Devolve null quando a chave secreta ainda não foi configurada.
export function criarClienteAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) return null;
  return createClient(url, chave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
