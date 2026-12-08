"use server";

// Ação "Sair": encerra a sessão NO SERVIDOR (apaga os cookies do login).
// Assim o navegador não precisa baixar a biblioteca do Supabase só para sair,
// o que deixa todas as páginas do painel mais leves.
import { criarClienteServidor } from "@/lib/supabase/server";

export async function sairDaConta() {
  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signOut();
  return { ok: !error };
}
