// Rota POST /api/sites/alterar
// Recebe { siteId, pedido, fotos[] }, confere login e plano, usa uma alteração
// (3 grátis por site; depois, 1 crédito de site) ANTES de chamar a IA, aplica
// a alteração e guarda a versão anterior (para o botão Desfazer).
// Se a IA falhar, a alteração/crédito é devolvida.
import { NextResponse } from "next/server";
import { temPlanoAtivo } from "@/config/planos";
import { alterarSiteComIA } from "@/lib/gerador-site/alterar";
import { ErroGeracaoSite, iaConfigurada } from "@/lib/gerador-site/ia";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import { criarClienteServidor } from "@/lib/supabase/server";

// A IA costuma levar de 20 segundos a 1 minuto.
export const maxDuration = 300;

const MAXIMO_DE_FOTOS = 6;

function erro(mensagem: string, status: number) {
  return NextResponse.json({ erro: mensagem }, { status });
}

// Desfaz a cobrança da alteração (usa a chave secreta do servidor).
async function devolverAlteracao(idSite: string, usuarioId: string, eraCredito: boolean, nome: string) {
  const admin = criarClienteAdmin();
  if (!admin) {
    console.error("[alterar site] alteração NÃO devolvida: falta SUPABASE_SERVICE_ROLE_KEY");
    return false;
  }
  const { error } = await admin.rpc("devolver_alteracao_site", {
    id_site: idSite,
    usuario: usuarioId,
    era_credito: eraCredito,
    descricao: `Alteração não feita: ${nome}`,
  });
  if (error) console.error("[alterar site] erro ao devolver", error);
  return !error;
}

export async function POST(request: Request) {
  // 1) Quem está pedindo? (precisa estar logado)
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return erro("Faça login para alterar sites.", 401);

  // 2) Lê e valida o pedido.
  let corpo: { siteId?: unknown; pedido?: unknown; fotos?: unknown };
  try {
    corpo = await request.json();
  } catch {
    return erro("Pedido inválido.", 400);
  }
  const siteId = typeof corpo.siteId === "string" ? corpo.siteId.slice(0, 64) : "";
  const pedido = typeof corpo.pedido === "string" ? corpo.pedido.trim() : "";
  if (!siteId) return erro("Site não informado.", 400);
  if (pedido.length < 3) return erro("Descreva o que você quer mudar no site.", 400);
  if (pedido.length > 1500) return erro("O pedido está muito longo (máximo 1.500 letras).", 400);

  // Fotos: só links da pasta do PRÓPRIO usuário no Storage do NexLead.
  const pastaDoUsuario = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/fotos-sites/${user.id}/`;
  const fotos = Array.isArray(corpo.fotos) ? corpo.fotos : [];
  if (fotos.length > MAXIMO_DE_FOTOS) return erro(`Envie no máximo ${MAXIMO_DE_FOTOS} fotos por vez.`, 400);
  if (!fotos.every((url) => typeof url === "string" && url.startsWith(pastaDoUsuario) && url.length < 400)) {
    return erro("Uma das fotos é inválida. Envie as fotos de novo.", 400);
  }

  // 3) Plano ativo e IA configurada.
  const { data: perfil } = await supabase
    .from("perfis")
    .select("plano")
    .eq("id", user.id)
    .maybeSingle();
  if (!temPlanoAtivo(perfil?.plano)) return erro("Assine um plano para alterar sites.", 403);
  if (!iaConfigurada()) {
    return erro("As alterações com IA ainda não estão disponíveis (falta a chave da Anthropic).", 503);
  }

  // 4) Busca o site (o RLS garante que é do próprio usuário).
  const { data: site } = await supabase
    .from("sites")
    .select("id, nome_comercio, html")
    .eq("id", siteId)
    .maybeSingle();
  if (!site) return erro("Site não encontrado.", 404);

  // 5) Usa uma alteração ANTES de chamar a IA (grátis ou 1 crédito).
  const { data: cobranca, error: erroCobranca } = await supabase.rpc("usar_alteracao_site", {
    id_site: site.id,
    descricao: `Alteração: ${site.nome_comercio}`,
  });
  if (erroCobranca) {
    if (erroCobranca.message.includes("sem_creditos")) {
      return erro("Você já usou as 3 alterações grátis deste site e seus créditos de site acabaram.", 402);
    }
    console.error("[alterar site] erro ao usar alteração", erroCobranca);
    return erro(
      "Não foi possível usar a alteração. Confira se o SQL 0008_alteracoes_site.sql foi executado no Supabase.",
      500,
    );
  }
  const eraCredito = cobranca === "credito";

  // 6) Pede a alteração para a IA e guarda (a versão atual vira a "anterior").
  try {
    const { html, resumo } = await alterarSiteComIA({
      html: site.html,
      pedido,
      fotos: fotos as string[],
    });

    const { error: erroSalvar } = await supabase
      .from("sites")
      .update({ html, html_anterior: site.html })
      .eq("id", site.id);
    if (erroSalvar) {
      console.error("[alterar site] erro ao salvar", erroSalvar);
      throw new ErroGeracaoSite("Não foi possível salvar a alteração. Tente de novo.");
    }

    return NextResponse.json({ resumo, usouCredito: eraCredito });
  } catch (e) {
    // Deu errado: devolve a alteração (e o crédito, se foi cobrado).
    const devolvida = await devolverAlteracao(site.id, user.id, eraCredito, site.nome_comercio);
    const aviso = devolvida
      ? eraCredito
        ? " Seu crédito foi devolvido."
        : " Essa tentativa não contou como alteração."
      : "";
    if (e instanceof ErroGeracaoSite) return erro(e.message + aviso, 502);
    console.error("[alterar site] erro inesperado", e);
    return erro("Algo deu errado ao alterar o site." + aviso, 500);
  }
}
