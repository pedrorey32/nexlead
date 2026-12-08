// Funções do perfil do usuário logado (só no servidor).
import "server-only";
import { criarClienteServidor, obterUsuarioLogado } from "@/lib/supabase/server";

// Primeiro nome do usuário logado (ex.: "Pedro"), ou "" se não tiver nome.
// Usado para assinar as mensagens prontas ("Meu nome é Pedro...").
export async function primeiroNomeDoUsuario() {
  const user = await obterUsuarioLogado();
  if (!user) return "";

  const supabase = await criarClienteServidor();
  const { data: perfil } = await supabase
    .from("perfis")
    .select("nome")
    .eq("id", user.id)
    .maybeSingle();

  // Quem entrou pelo Google pode não ter nome no perfil; tenta o do Google.
  const nome = perfil?.nome || user.nomeDoCadastro;
  return nome.trim().split(/\s+/)[0] ?? "";
}
