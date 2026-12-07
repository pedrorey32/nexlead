"use server";

// Ações do painel do administrador. Cada ação confere DE NOVO, no servidor,
// se quem está pedindo é administrador (nunca confia no navegador).
import { revalidatePath } from "next/cache";
import { ehAdmin } from "@/lib/admin";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import { criarClienteServidor } from "@/lib/supabase/server";

type Resposta = { ok: true } | { ok: false; erro: string };

const PLANOS_VALIDOS = ["inativo", "mensal", "vitalicio"];

// Número inteiro entre 0 e 100.000 (ou null se for inválido).
function creditoValido(valor: unknown) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= 0 && numero <= 100000 ? numero : null;
}

// Muda o plano e os créditos de um usuário.
export async function atualizarUsuario(
  id: string,
  dados: { plano: string; creditosBusca: number; creditosSite: number },
): Promise<Resposta> {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!ehAdmin(user)) return { ok: false, erro: "Você não tem permissão para isso." };

  const admin = criarClienteAdmin();
  if (!admin) return { ok: false, erro: "Falta configurar a SUPABASE_SERVICE_ROLE_KEY." };

  if (!PLANOS_VALIDOS.includes(dados.plano)) return { ok: false, erro: "Plano inválido." };
  const creditosBusca = creditoValido(dados.creditosBusca);
  const creditosSite = creditoValido(dados.creditosSite);
  if (creditosBusca === null || creditosSite === null) {
    return { ok: false, erro: "Os créditos precisam ser números inteiros entre 0 e 100.000." };
  }

  const { error } = await admin
    .from("perfis")
    .update({ plano: dados.plano, creditos_busca: creditosBusca, creditos_site: creditosSite })
    .eq("id", id);
  if (error) {
    console.error("[admin] erro ao atualizar usuário", error);
    return { ok: false, erro: "Não foi possível salvar. Tente novamente." };
  }

  revalidatePath("/painel/admin");
  return { ok: true };
}
