"use client";

// Botão "Sair": pede ao servidor para encerrar a sessão (veja actions.ts) e
// depois recarrega a página de login do zero, sem nada em cache.
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { sairDaConta } from "./actions";

export function BotaoSair() {
  const [saindo, setSaindo] = useState(false);

  async function sair() {
    setSaindo(true);
    const { ok } = await sairDaConta();

    if (!ok) {
      toast.error("Não foi possível sair. Tente novamente.");
      setSaindo(false);
      return;
    }

    // Apaga o que ficou guardado nesta aba (ex.: a última busca de clientes),
    // para a próxima pessoa que entrar neste navegador não ver.
    sessionStorage.clear();

    // Recarregamento completo: garante que nenhuma tela logada fique na memória.
    window.location.assign("/entrar");
  }

  return (
    <Button variant="outline" size="sm" onClick={sair} disabled={saindo}>
      {saindo ? "Saindo..." : "Sair"}
    </Button>
  );
}
