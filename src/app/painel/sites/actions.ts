"use server";

// Ações dos sites gerados. Rodam NO SERVIDOR.
// O RLS do banco garante que cada usuário só mexe nos próprios sites.
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

type Resposta<T = undefined> = { ok: true; dados?: T } | { ok: false; erro: string };

// Confere o login e devolve o cliente do Supabase.
async function exigirLogin() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ? supabase : null;
}

export async function excluirSite(id: string): Promise<Resposta> {
  const supabase = await exigirLogin();
  if (!supabase) return { ok: false, erro: "Faça login novamente." };

  const { error } = await supabase.from("sites").delete().eq("id", String(id).slice(0, 64));
  if (error) return { ok: false, erro: "Não foi possível excluir o site." };

  revalidatePath("/painel/sites");
  revalidatePath("/painel/leads");
  return { ok: true };
}

// Cria o link público do site (se ainda não existir) e devolve o código.
// O código é aleatório e difícil de adivinhar (16 letras/números).
export async function criarLinkPublico(id: string): Promise<Resposta<string>> {
  const supabase = await exigirLogin();
  if (!supabase) return { ok: false, erro: "Faça login novamente." };
  const idSite = String(id).slice(0, 64);

  const { data: site } = await supabase
    .from("sites")
    .select("link_publico")
    .eq("id", idSite)
    .maybeSingle();
  if (!site) {
    return {
      ok: false,
      erro: "Site não encontrado. Confira se o SQL 0006_link_publico.sql foi executado no Supabase.",
    };
  }
  if (site.link_publico) return { ok: true, dados: site.link_publico };

  const codigo = randomBytes(12).toString("base64url"); // ex.: "k3Jd92xQaPz1Vb7T"
  const { error } = await supabase.from("sites").update({ link_publico: codigo }).eq("id", idSite);
  if (error) return { ok: false, erro: "Não foi possível criar o link. Tente novamente." };

  revalidatePath(`/painel/sites/${idSite}`);
  return { ok: true, dados: codigo };
}

// Desfaz a última alteração: volta para a versão anterior do site.
// (troca a versão atual pela anterior, então dá para "refazer" clicando de novo)
export async function desfazerAlteracao(id: string): Promise<Resposta> {
  const supabase = await exigirLogin();
  if (!supabase) return { ok: false, erro: "Faça login novamente." };
  const idSite = String(id).slice(0, 64);

  const { data: site } = await supabase
    .from("sites")
    .select("html, html_anterior")
    .eq("id", idSite)
    .maybeSingle();
  if (!site?.html_anterior) return { ok: false, erro: "Não há alteração para desfazer." };

  const { error } = await supabase
    .from("sites")
    .update({ html: site.html_anterior, html_anterior: site.html })
    .eq("id", idSite);
  if (error) return { ok: false, erro: "Não foi possível desfazer. Tente novamente." };

  revalidatePath(`/painel/sites/${idSite}`);
  return { ok: true };
}

// Desativa o link: quem tinha o link antigo não consegue mais abrir o site.
export async function desativarLinkPublico(id: string): Promise<Resposta> {
  const supabase = await exigirLogin();
  if (!supabase) return { ok: false, erro: "Faça login novamente." };
  const idSite = String(id).slice(0, 64);

  const { error } = await supabase.from("sites").update({ link_publico: null }).eq("id", idSite);
  if (error) return { ok: false, erro: "Não foi possível desativar o link." };

  revalidatePath(`/painel/sites/${idSite}`);
  return { ok: true };
}
