"use client";

// Janela "🎉 Parabéns! Quanto você cobrou?".
// Abre sozinha quando um lead é movido para "Fechado" e também ao clicar
// em "+ Informar valor" num cartão fechado sem valor.
import { useState } from "react";
import { Loader2, PartyPopper } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { converterValorEmReais, type LeadSalvo } from "@/lib/leads";
import { definirValorFechado } from "./actions";

// Sugestões de valor para quem está começando e não sabe quanto colocar.
const VALORES_RAPIDOS = [300, 500, 800, 1200];

export function JanelaValorFechado({
  lead,
  aoFechar,
  aoSalvar,
}: {
  lead: LeadSalvo | null; // null = janela fechada
  aoFechar: () => void;
  aoSalvar: (id: string, valor: number) => void;
}) {
  return (
    <Dialog open={lead !== null} onOpenChange={(aberta) => !aberta && aoFechar()}>
      <DialogContent className="sm:max-w-md">
        {/* "key" limpa o campo quando a janela abre para outro lead */}
        {lead && (
          <Conteudo key={lead.id} lead={lead} aoFechar={aoFechar} aoSalvar={aoSalvar} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function Conteudo({
  lead,
  aoFechar,
  aoSalvar,
}: {
  lead: LeadSalvo;
  aoFechar: () => void;
  aoSalvar: (id: string, valor: number) => void;
}) {
  const [valor, setValor] = useState(
    lead.valor_fechado !== null ? String(lead.valor_fechado).replace(".", ",") : "",
  );
  const [salvando, setSalvando] = useState(false);

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    const numero = converterValorEmReais(valor);
    if (numero === null || Number.isNaN(numero) || numero < 0) {
      toast.error("Digite um valor válido, ex.: 500 ou 1.200,00");
      return;
    }
    setSalvando(true);
    const resposta = await definirValorFechado(lead.id, numero);
    setSalvando(false);
    if (!resposta.ok) {
      toast.error(resposta.erro);
      return;
    }
    aoSalvar(lead.id, numero);
    toast.success("Valor salvo! Ele já entrou no seu faturamento. 💰");
    aoFechar();
  }

  return (
    <form onSubmit={salvar} className="flex flex-col gap-5">
      <DialogHeader>
        <span className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-success/15 text-success">
          <PartyPopper className="size-6" />
        </span>
        <DialogTitle className="text-xl">Parabéns! {lead.nome} virou cliente 🎉</DialogTitle>
        <DialogDescription>
          Quanto você cobrou por este site? O valor entra no seu total
          &quot;Faturado&quot; em Meus clientes.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="valor-fechado">Valor cobrado (R$)</Label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
            R$
          </span>
          <Input
            id="valor-fechado"
            inputMode="decimal"
            autoFocus
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            placeholder="0,00"
            className="h-12 pl-10 text-lg font-semibold"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {VALORES_RAPIDOS.map((sugestao) => (
            <button
              key={sugestao}
              type="button"
              onClick={() => setValor(String(sugestao))}
              className="rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground hover:border-primary/50 hover:text-foreground"
            >
              R$ {sugestao.toLocaleString("pt-BR")}
            </button>
          ))}
        </div>
      </div>

      <DialogFooter className="gap-2 sm:gap-2">
        <Button type="button" variant="ghost" onClick={aoFechar}>
          Informar depois
        </Button>
        <Button type="submit" disabled={salvando}>
          {salvando && <Loader2 className="animate-spin" />}
          Salvar valor
        </Button>
      </DialogFooter>
    </form>
  );
}
