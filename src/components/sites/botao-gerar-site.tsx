"use client";

// Botão "Gerar site": pede ao servidor para criar o site do lead e, enquanto
// isso, mostra uma janela com o progresso. Quando termina, abre o site.
// Pode receber o id do lead salvo (leadId) ou o id do Google (placeId).
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

// Frases que vão aparecendo enquanto o site é criado.
const ETAPAS = [
  "Lendo as informações do comércio…",
  "Escolhendo as cores e o estilo…",
  "Escrevendo os textos…",
  "Montando a versão para celular…",
  "Dando os toques finais…",
];

export function BotaoGerarSite({
  nomeComercio,
  leadId,
  placeId,
  antesDeGerar,
  texto = "Gerar site",
  className,
  size,
  variant,
}: {
  nomeComercio: string;
  leadId?: string;
  placeId?: string;
  // Roda antes de gerar (ex.: salvar o lead da busca). Devolve false para cancelar.
  antesDeGerar?: () => Promise<boolean>;
  texto?: string;
  className?: string;
  size?: React.ComponentProps<typeof Button>["size"];
  variant?: React.ComponentProps<typeof Button>["variant"];
}) {
  const router = useRouter();
  const [gerando, setGerando] = useState(false);
  const [etapa, setEtapa] = useState(0);

  // Avança a frase de progresso a cada poucos segundos.
  useEffect(() => {
    if (!gerando) return;
    const relogio = setInterval(
      () => setEtapa((atual) => Math.min(atual + 1, ETAPAS.length - 1)),
      2500,
    );
    return () => clearInterval(relogio);
  }, [gerando]);

  async function gerar() {
    setEtapa(0);
    setGerando(true);
    try {
      if (antesDeGerar && !(await antesDeGerar())) return;

      const resposta = await fetch("/api/sites/gerar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, placeId }),
      });
      const dados = await resposta.json().catch(() => ({}));
      if (!resposta.ok) {
        toast.error(dados.erro ?? "Não foi possível gerar o site.");
        return;
      }
      toast.success(
        dados.demonstracao
          ? "Site de demonstração criado! (sem IA e sem gastar crédito)"
          : "Site criado com IA! 🎉",
      );
      router.push(`/painel/sites/${dados.id}`);
      router.refresh(); // atualiza os créditos no menu
    } catch {
      toast.error("Sem conexão. Confira sua internet e tente de novo.");
    } finally {
      setGerando(false);
    }
  }

  return (
    <>
      <Button onClick={gerar} disabled={gerando} className={className} size={size} variant={variant}>
        {gerando ? <Loader2 className="animate-spin" /> : <Sparkles />}
        {texto}
      </Button>

      {/* Janela de progresso (não dá para fechar enquanto gera) */}
      <Dialog open={gerando}>
        <DialogContent
          className="sm:max-w-md"
          showCloseButton={false}
          onEscapeKeyDown={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader className="items-center text-center">
            <span className="relative mb-2 flex size-16 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-2xl bg-primary/20" />
              <span className="relative flex size-16 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                <Sparkles className="size-8" />
              </span>
            </span>
            <DialogTitle className="text-xl">Criando o site de {nomeComercio}</DialogTitle>
            <DialogDescription>
              Isso pode levar até 2 minutos. Não feche esta página.
            </DialogDescription>
          </DialogHeader>
          <ul className="flex flex-col gap-2 text-sm">
            {ETAPAS.map((frase, indice) => (
              <li
                key={frase}
                className={cn(
                  "flex items-center gap-2 transition-opacity",
                  indice > etapa && "opacity-30",
                )}
              >
                {indice < etapa ? (
                  <span className="text-success">✓</span>
                ) : indice === etapa ? (
                  <Loader2 className="size-3.5 animate-spin text-primary" />
                ) : (
                  <span className="text-muted-foreground">•</span>
                )}
                {frase}
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}
