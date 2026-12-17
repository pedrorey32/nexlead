// Rota POST /api/sites/gerar
// Recebe { leadId } ou { placeId } (de um lead já salvo) e o { estilo } escolhido
// (id de um esqueleto em src/lib/gerador-site/esqueletos.ts), confere login,
// assinatura e créditos, gera o site e guarda na tabela "sites".
// - Com ANTHROPIC_API_KEY: gera com IA e usa 1 crédito de site.
//   O crédito é descontado ANTES de gerar (assim ninguém gera vários sites
//   ao mesmo tempo com um crédito só) e devolvido se a geração falhar.
// - Sem a chave (só no "npm run dev"): usa o modelo de demonstração, sem
//   gastar crédito, para dar para testar as telas.
import { NextResponse } from "next/server";
import { temPlanoAtivo } from "@/config/planos";
import { dadosDoLead } from "@/lib/gerador-site/dados";
import { ESQUELETOS } from "@/lib/gerador-site/esqueletos";
import { ErroGeracaoSite, gerarSiteComIA, iaConfigurada } from "@/lib/gerador-site/ia";
import { gerarSiteDemonstracao } from "@/lib/gerador-site/modelo-demonstracao";
import { normalizarLead } from "@/lib/leads";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import { criarClienteServidor } from "@/lib/supabase/server";

// A prévia costuma ficar pronta em menos de 1 minuto (a IA é cancelada em 120 s).
export const maxDuration = 150;

function erro(mensagem: string, status: number) {
  return NextResponse.json({ erro: mensagem }, { status });
}

// Devolve o crédito de site ao usuário (usa a chave secreta do servidor).
async function devolverCredito(usuarioId: string, nomeComercio: string) {
  const admin = criarClienteAdmin();
  if (!admin) {
    console.error("[gerar site] crédito NÃO devolvido: falta SUPABASE_SERVICE_ROLE_KEY");
    return false;
  }
  const { error } = await admin.rpc("devolver_credito_site", {
    usuario: usuarioId,
    descricao: nomeComercio, // aparece no "Histórico de uso"
  });
  if (error) console.error("[gerar site] erro ao devolver crédito", error);
  return !error;
}

export async function POST(request: Request) {
  // 1) Quem está pedindo? (precisa estar logado)
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return erro("Faça login para gerar sites.", 401);

  // 2) Qual lead? (pelo id do lead salvo ou pelo id do Google)
  let corpo: { leadId?: unknown; placeId?: unknown; estilo?: unknown };
  try {
    corpo = await request.json();
  } catch {
    return erro("Pedido inválido.", 400);
  }
  const leadId = typeof corpo.leadId === "string" ? corpo.leadId.slice(0, 64) : "";
  const placeId = typeof corpo.placeId === "string" ? corpo.placeId.slice(0, 300) : "";
  if (!leadId && !placeId) return erro("Escolha um cliente para gerar o site.", 400);
  // Estilo escolhido: só vale se for um dos esqueletos existentes (senão, sorteia).
  const estilo = ESQUELETOS.some((e) => e.id === corpo.estilo) ? (corpo.estilo as string) : undefined;

  // 3) Assinatura ativa (conferida no servidor, nunca no navegador).
  const { data: perfil } = await supabase
    .from("perfis")
    .select("plano")
    .eq("id", user.id)
    .maybeSingle();
  if (!perfil) return erro("Seu perfil não foi encontrado.", 500);
  if (!temPlanoAtivo(perfil.plano)) return erro("Assine um plano para gerar sites.", 403);

  const comIA = iaConfigurada();
  const demonstracao = !comIA && process.env.NODE_ENV === "development";
  if (!comIA && !demonstracao) {
    return erro("O gerador de sites ainda não está disponível. Tente mais tarde.", 503);
  }

  // 4) Busca o lead (o RLS garante que é do próprio usuário).
  const consulta = supabase.from("leads").select("*");
  const { data: linha } = await (leadId
    ? consulta.eq("id", leadId)
    : consulta.eq("place_id", placeId)
  ).maybeSingle();
  if (!linha) return erro("Cliente não encontrado. Salve o cliente antes de gerar o site.", 404);
  const lead = normalizarLead(linha);

  // 5) Com IA: desconta 1 crédito ANTES de gerar.
  if (comIA) {
    const { error: erroCredito } = await supabase.rpc("consumir_credito", {
      tipo_credito: "site",
      descricao: lead.nome, // aparece no "Histórico de uso"
    });
    if (erroCredito) {
      if (erroCredito.message.includes("sem_creditos")) {
        return erro("Seus créditos de site acabaram.", 402);
      }
      console.error("[gerar site] erro ao descontar crédito", erroCredito);
      return erro("Não foi possível usar seu crédito. Tente novamente.", 500);
    }
  }

  // 6) Gera o site e guarda no banco.
  try {
    const html = comIA
      ? await gerarSiteComIA(dadosDoLead(lead), estilo)
      : gerarSiteDemonstracao(dadosDoLead(lead));

    const { data: site, error: erroSalvar } = await supabase
      .from("sites")
      .insert({
        lead_id: lead.id,
        nome_comercio: lead.nome.slice(0, 120),
        origem: comIA ? "ia" : "demonstracao",
        html,
      })
      .select("id")
      .single();
    if (erroSalvar || !site) {
      console.error("[gerar site] erro ao salvar", erroSalvar);
      throw new ErroGeracaoSite(
        "Não foi possível salvar o site. Confira se o SQL 0005_sites.sql foi executado no Supabase.",
      );
    }
    return NextResponse.json({ id: site.id, demonstracao });
  } catch (e) {
    // Deu errado: devolve o crédito (se foi descontado).
    const devolvido = comIA ? await devolverCredito(user.id, lead.nome): false;
    const aviso = devolvido ? " Seu crédito foi devolvido." : "";
    if (e instanceof ErroGeracaoSite) return erro(e.message + aviso, 502);
    console.error("[gerar site] erro inesperado", e);
    return erro("Algo deu errado ao criar o site." + aviso, 500);
  }
}
