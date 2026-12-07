"use client";

// Botão "Salvar" do cartão de resultado da busca.
// Salva o comércio em "Meus leads" (não gasta crédito).
import { useState } from "react";
import Link from "next/link";
import { BookmarkCheck, BookmarkPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Lead } from "@/lib/google-places";
import { salvarLeadDaBusca } from "../leads/actions";

export function BotaoSalvarLead({
  lead,
  salvo,
  aoSalvar,
}: {
  lead: Lead;
  salvo: boolean;
  aoSalvar: (id: string) => void;
}) {
  const [salvando, setSalvando] = useState(false);

  if (salvo) {
    return (
      <Button variant="secondary" asChild className="w-full">
        <Link href="/painel/leads">
          <BookmarkCheck /> Salvo em Meus clientes
        </Link>
      </Button>
    );
  }

  async function salvar() {
    setSalvando(true);
    const resposta = await salvarLeadDaBusca(lead);
    setSalvando(false);
    if (!resposta.ok) {
      toast.error(resposta.erro);
      return;
    }
    aoSalvar(lead.id);
    toast.success(`${lead.nome} salvo em Meus clientes.`);
  }

  return (
    <Button variant="outline" onClick={salvar} disabled={salvando} className="w-full">
      {salvando ? <Loader2 className="animate-spin" /> : <BookmarkPlus />}
      Salvar cliente
    </Button>
  );
}
