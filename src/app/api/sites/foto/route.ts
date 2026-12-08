// Rota POST /api/sites/foto
// Recebe UMA foto (já reduzida no navegador), confere login, plano, tipo e
// tamanho, e guarda na pasta "fotos-sites" do Supabase Storage, dentro da
// pasta do próprio usuário. Devolve o link público da foto.
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { temPlanoAtivo } from "@/config/planos";
import { criarClienteServidor } from "@/lib/supabase/server";

const TIPOS_ACEITOS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const TAMANHO_MAXIMO = 3 * 1024 * 1024; // 3 MB

function erro(mensagem: string, status: number) {
  return NextResponse.json({ erro: mensagem }, { status });
}

export async function POST(request: Request) {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return erro("Faça login para enviar fotos.", 401);

  const { data: perfil } = await supabase
    .from("perfis")
    .select("plano")
    .eq("id", user.id)
    .maybeSingle();
  if (!temPlanoAtivo(perfil?.plano)) return erro("Assine um plano para enviar fotos.", 403);

  let arquivo: FormDataEntryValue | null;
  try {
    arquivo = (await request.formData()).get("foto");
  } catch {
    return erro("Pedido inválido.", 400);
  }
  if (!(arquivo instanceof File)) return erro("Escolha uma foto.", 400);

  const extensao = TIPOS_ACEITOS[arquivo.type];
  if (!extensao) return erro("Envie uma foto em JPG, PNG ou WEBP.", 400);
  if (arquivo.size > TAMANHO_MAXIMO) return erro("A foto é grande demais (máximo 3 MB).", 400);

  // Caminho: <id do usuário>/<nome aleatório>.jpg (o Storage só deixa gravar na própria pasta).
  const caminho = `${user.id}/${randomUUID()}.${extensao}`;
  const { error } = await supabase.storage.from("fotos-sites").upload(caminho, arquivo, {
    contentType: arquivo.type,
    upsert: false,
  });
  if (error) {
    console.error("[enviar foto]", error);
    return erro(
      "Não foi possível enviar a foto. Confira se o SQL 0008_alteracoes_site.sql foi executado no Supabase.",
      500,
    );
  }

  const { data } = supabase.storage.from("fotos-sites").getPublicUrl(caminho);
  return NextResponse.json({ url: data.publicUrl });
}
