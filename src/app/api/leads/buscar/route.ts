// Rota POST /api/leads/buscar
// Recebe { nicho, cidade, proximaPagina? }, confere login e créditos, busca
// UMA página (até 20 lugares) no Google e desconta 1 crédito SÓ se deu certo.
import { NextResponse } from "next/server";
import { criarClienteServidor } from "@/lib/supabase/server";
import { buscarComerciosSemSite, ErroGooglePlaces } from "@/lib/google-places";
import { temPlanoAtivo } from "@/config/planos";
import { buscarLeadsDeExemplo, modoDemonstracaoAtivo } from "@/lib/leads-de-exemplo";

function erro(mensagem: string, status: number) {
  return NextResponse.json({ erro: mensagem }, { status });
}

export async function POST(request: Request) {
  // 1) Quem está pedindo? (precisa estar logado)
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return erro("Faça login para buscar clientes.", 401);

  // 2) Lê e valida o que foi digitado.
  let corpo: { nicho?: unknown; cidade?: unknown; proximaPagina?: unknown };
  try {
    corpo = await request.json();
  } catch {
    return erro("Pedido inválido.", 400);
  }
  const nicho = String(corpo.nicho ?? "").trim();
  const cidade = String(corpo.cidade ?? "").trim();
  if (nicho.length < 2 || nicho.length > 60) {
    return erro("Digite um nicho entre 2 e 60 caracteres.", 400);
  }
  if (cidade.length < 2 || cidade.length > 80) {
    return erro("Digite uma cidade ou bairro entre 2 e 80 caracteres.", 400);
  }
  // Token da próxima página (só vem no botão "Carregar mais").
  const proximaPagina =
    typeof corpo.proximaPagina === "string" && corpo.proximaPagina.length > 0
      ? corpo.proximaPagina
      : undefined;
  if (proximaPagina && proximaPagina.length > 4096) {
    return erro("Pedido inválido.", 400);
  }

  // 3) Tem assinatura ativa e crédito? (conferido no servidor, nunca no navegador)
  const { data: perfil } = await supabase
    .from("perfis")
    .select("plano, creditos_busca")
    .eq("id", user.id)
    .maybeSingle();
  if (!perfil) return erro("Seu perfil não foi encontrado.", 500);
  if (!temPlanoAtivo(perfil.plano)) {
    return erro("Assine um plano para buscar clientes.", 403);
  }
  if (perfil.creditos_busca <= 0) {
    return erro("Seus créditos de busca acabaram.", 402);
  }

  // 4) Busca no Google (ou dados fictícios, no modo de demonstração).
  const demonstracao = modoDemonstracaoAtivo();
  let resultado;
  try {
    resultado = demonstracao
      ? buscarLeadsDeExemplo(nicho, cidade, proximaPagina)
      : await buscarComerciosSemSite(nicho, cidade, proximaPagina);
  } catch (e) {
    if (e instanceof ErroGooglePlaces) return erro(e.message, 502);
    console.error("[buscar leads] erro inesperado", e);
    return erro("Algo deu errado na busca. Tente novamente.", 500);
  }

  // 5) Deu certo: desconta 1 crédito (a função do banco nunca deixa ficar negativo).
  //    No modo de demonstração não desconta nada.
  const { data: creditosRestantes, error: erroCredito } = demonstracao
    ? { data: perfil.creditos_busca, error: null }
    : await supabase.rpc("consumir_credito", {
        tipo_credito: "busca",
        // Aparece no "Histórico de uso" (ex.: "barbearia em Santos").
        descricao: `${nicho} em ${cidade}${proximaPagina ? " (mais resultados)" : ""}`,
      });
  if (erroCredito) {
    if (erroCredito.message.includes("sem_creditos")) {
      return erro("Seus créditos de busca acabaram.", 402);
    }
    console.error("[buscar leads] erro ao descontar crédito", erroCredito);
    return erro(
      "Não foi possível descontar o crédito. Confira se o SQL 0002_creditos.sql foi executado no Supabase.",
      500,
    );
  }

  // Quais desses comércios o usuário já salvou (para mostrar "Salvo ✓").
  const ids = resultado.leads.map((lead) => lead.id);
  const { data: salvos } = ids.length
    ? await supabase.from("leads").select("place_id").in("place_id", ids)
    : { data: [] };

  return NextResponse.json({
    leads: resultado.leads,
    jaSalvos: (salvos ?? []).map((linha) => linha.place_id),
    totalAnalisados: resultado.totalAnalisados,
    proximaPagina: resultado.proximaPagina,
    creditosRestantes,
    demonstracao, // true = dados fictícios (a tela mostra um aviso)
  });
}
