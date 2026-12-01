"use client";

// Botão "Sair": encerra a sessão direto no navegador (apaga os cookies do
// login) e depois recarrega a página de login do zero, sem nada em cache.
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { criarClienteNavegador } from "@/lib/supabase/client";

export function BotaoSair() {
  const [saindo, setSaindo] = useState(false);

  async function sair() {
    setSaindo(true);
    const supabase = criarClienteNavegador();
    const { error } = await supabase.auth.signOut();

    if (error) {
      toast.error("Não foi possível sair. Tente novamente.");
      setSaindo(false);
      return;
    }

    // Recarregamento completo: garante que nenhuma tela logada fique na memória.
    window.location.assign("/entrar");
  }

  return (
    <Button variant="outline" size="sm" onClick={sair} disabled={saindo}>
      {saindo ? "Saindo..." : "Sair"}
    </Button>
  );
}
