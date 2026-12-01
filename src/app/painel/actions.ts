"use server";

// Ações do painel que rodam no servidor.
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

// Botão "Sair": encerra a sessão e volta para a tela de login.
export async function sair() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut();
  redirect("/entrar");
}
