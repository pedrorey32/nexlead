// Funções do perfil do usuário logado (só no servidor).
import "server-only";
import { criarClienteServidor } from "@/lib/supabase/server";

// Primeiro nome do usuário logado (ex.: "Pedro"), ou "" se não tiver nome.
// Usado para assinar as mensagens prontas ("Meu nome é Pedro...").
export async function primeiroNomeDoUsuario() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "";

  const { data: perfil } = await supabase
    .from("perfis")
    .select("nome")
    .eq("id", user.id)
    .maybeSingle();

  // Quem entrou pelo Google pode não ter nome no perfil; tenta o do Google.
  const nome = perfil?.nome || (user.user_metadata?.full_name as string | undefined) || "";
  return nome.trim().split(/\s+/)[0] ?? "";
}
