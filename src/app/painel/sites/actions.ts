"use server";

// Ações dos sites gerados. Rodam NO SERVIDOR.
// O RLS do banco garante que cada usuário só mexe nos próprios sites.
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

export async function excluirSite(id: string): Promise<{ ok: true } | { ok: false; erro: string }> {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: "Faça login novamente." };

  const { error } = await supabase.from("sites").delete().eq("id", String(id).slice(0, 64));
  if (error) return { ok: false, erro: "Não foi possível excluir o site." };

  revalidatePath("/painel/sites");
  revalidatePath("/painel/leads");
  return { ok: true };
}
