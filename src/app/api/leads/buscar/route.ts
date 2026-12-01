// Rota POST /api/leads/buscar
// Recebe { nicho, cidade }, confere login e créditos, busca no Google e
// desconta 1 crédito de busca SÓ se a busca deu certo.
import { NextResponse } from "next/server";
import { criarClienteServidor } from "@/lib/supabase/server";
import { buscarComerciosSemSite, ErroGooglePlaces } from "@/lib/google-places";

function erro(mensagem: string, status: number) {
  return NextResponse.json({ erro: mensagem }, { status });
}

export async function POST(request: Request) {
  // 1) Quem está pedindo? (precisa estar logado)
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return erro("Faça login para buscar leads.", 401);

  // 2) Lê e valida o que foi digitado.
  let corpo: { nicho?: unknown; cidade?: unknown };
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

  // 3) Tem crédito? (conferido no servidor, nunca no navegador)
  const { data: perfil } = await supabase
    .from("perfis")
    .select("creditos_busca")
    .eq("id", user.id)
    .maybeSingle();
  if (!perfil) return erro("Seu perfil não foi encontrado.", 500);
  if (perfil.creditos_busca <= 0) {
    return erro("Seus créditos de busca acabaram.", 402);
  }

  // 4) Busca no Google.
  let resultado;
  try {
    resultado = await buscarComerciosSemSite(nicho, cidade);
  } catch (e) {
    if (e instanceof ErroGooglePlaces) return erro(e.message, 502);
    console.error("[buscar leads] erro inesperado", e);
    return erro("Algo deu errado na busca. Tente novamente.", 500);
  }

  // 5) Deu certo: desconta 1 crédito (a função do banco nunca deixa ficar negativo).
  const { data: creditosRestantes, error: erroCredito } = await supabase.rpc(
    "consumir_credito",
    { tipo_credito: "busca" },
  );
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

  return NextResponse.json({
    leads: resultado.leads,
    totalAnalisados: resultado.totalAnalisados,
    creditosRestantes,
  });
}
