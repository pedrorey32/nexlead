"use server";

// Ações da página "Meu plano". Rodam NO SERVIDOR.
import { revalidatePath } from "next/cache";
import { traduzirErro } from "@/lib/supabase/erros";
import { criarClienteServidor } from "@/lib/supabase/server";

type Resposta = { ok: true } | { ok: false; erro: string };

// Muda o nome do usuário (tabela "perfis").
// O banco só deixa o usuário alterar a coluna "nome" do próprio perfil
// (plano e créditos ninguém altera pelo navegador).
export async function atualizarNome(nome: string): Promise<Resposta> {
  const limpo = String(nome ?? "").trim().replace(/\s+/g, " ");
  if (limpo.length < 2 || limpo.length > 60) {
    return { ok: false, erro: "O nome precisa ter entre 2 e 60 letras." };
  }

  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: "Faça login novamente." };

  const { error } = await supabase.from("perfis").update({ nome: limpo }).eq("id", user.id);
  if (error) return { ok: false, erro: "Não foi possível salvar o nome. Tente de novo." };

  // Atualiza o nome que aparece no menu lateral e nas outras páginas.
  revalidatePath("/painel", "layout");
  return { ok: true };
}

// Troca (ou cria) a senha de quem está logado.
// Roda no servidor, com a sessão do próprio usuário (cookies do login).
export async function trocarSenha(senha: string): Promise<Resposta> {
  const nova = String(senha ?? "");
  if (nova.length < 6 || nova.length > 72) {
    return { ok: false, erro: "A senha precisa ter entre 6 e 72 caracteres." };
  }

  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: "Faça login novamente." };

  const { error } = await supabase.auth.updateUser({ password: nova });
  if (error) return { ok: false, erro: traduzirErro(error.message) };
  return { ok: true };
}
