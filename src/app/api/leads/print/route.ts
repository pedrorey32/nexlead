// Rota POST /api/leads/print
// Recebe o print de um perfil do Instagram, lê com IA e devolve os dados para o
// assinante CONFERIR antes de salvar. Não gasta crédito, mas tem limite por dia
// (função registrar_leitura_print, no 0010_instagram.sql). O print não é guardado.
import { NextResponse } from "next/server";
import { temPlanoAtivo } from "@/config/planos";
import { iaConfigurada } from "@/lib/gerador-site/ia";
import { lerPrintDoInstagram, type TipoDeImagem } from "@/lib/ler-print";
import { criarClienteServidor } from "@/lib/supabase/server";

export const maxDuration = 100;

const TIPOS_ACEITOS = ["image/jpeg", "image/png", "image/webp"];
const TAMANHO_MAXIMO = 3 * 1024 * 1024; // 3 MB (o navegador já reduz antes de enviar)

function erro(mensagem: string, status: number) {
  return NextResponse.json({ erro: mensagem }, { status });
}

export async function POST(request: Request) {
  // 1) Login e assinatura, conferidos no servidor.
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return erro("Faça login para enviar o print.", 401);

  const { data: perfil } = await supabase
    .from("perfis")
    .select("plano")
    .eq("id", user.id)
    .maybeSingle();
  if (!temPlanoAtivo(perfil?.plano)) return erro("Assine um plano para usar esta função.", 403);
  if (!iaConfigurada()) return erro("A leitura de prints ainda não está disponível.", 503);

  // 2) A imagem.
  let print: FormDataEntryValue | null;
  try {
    print = (await request.formData()).get("print");
  } catch {
    return erro("Pedido inválido.", 400);
  }
  if (!(print instanceof File)) return erro("Envie o print do perfil.", 400);
  if (!TIPOS_ACEITOS.includes(print.type)) return erro("Envie uma imagem JPG, PNG ou WEBP.", 400);
  if (print.size > TAMANHO_MAXIMO) return erro("A imagem é grande demais (máximo 3 MB).", 400);

  // 3) Limite de leituras por dia.
  const { data: liberado, error: erroLimite } = await supabase.rpc("registrar_leitura_print");
  if (erroLimite) {
    console.error("[ler print] erro no limite diário", erroLimite);
    return erro(
      "Não foi possível ler o print. Confira se o SQL 0010_instagram.sql foi executado no Supabase.",
      500,
    );
  }
  if (!liberado) return erro("Você chegou ao limite de prints de hoje. Tente de novo amanhã.", 429);

  // 4) Leitura com IA.
  try {
    const base64 = Buffer.from(await print.arrayBuffer()).toString("base64");
    const leitura = await lerPrintDoInstagram(base64, print.type as TipoDeImagem);
    if (!leitura) {
      return erro("Esta imagem não parece um perfil do Instagram. Tire o print da página do perfil.", 422);
    }
    return NextResponse.json({ leitura });
  } catch (e) {
    console.error("[ler print]", e);
    return erro("Não foi possível ler o print agora. Tente de novo em instantes.", 502);
  }
}
