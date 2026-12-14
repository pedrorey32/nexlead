"use client";

// Botão "Gerar site": primeiro abre uma janela para o assinante ESCOLHER o
// estilo do site (4 modelos, veja src/lib/gerador-site/estilos.ts). Depois pede
// ao servidor para criar o site e mostra o progresso. Quando termina, abre o site.
// Pode receber o id do lead salvo (leadId) ou o id do Google (placeId).
import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Check, Loader2, Sparkles } from "lucide-react";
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
import { ESTILOS_DE_SITE } from "@/lib/gerador-site/estilos";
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
  const [escolhendo, setEscolhendo] = useState(false); // janela de escolher o estilo
  const [estilo, setEstilo] = useState(ESTILOS_DE_SITE[0].id);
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
    setEscolhendo(false);
    setEtapa(0);
    setGerando(true);
    try {
      if (antesDeGerar && !(await antesDeGerar())) return;

      const resposta = await fetch("/api/sites/gerar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, placeId, estilo }),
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
      <Button onClick={() => setEscolhendo(true)} disabled={gerando} className={className} size={size} variant={variant}>
        {gerando ? <Loader2 className="animate-spin" /> : <Sparkles />}
        {texto}
      </Button>

      {/* Janela para escolher o estilo do site */}
      <Dialog open={escolhendo} onOpenChange={setEscolhendo}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl">Escolha o estilo do site</DialogTitle>
            <DialogDescription>
              As cores e os textos são criados para {nomeComercio}. O estilo define o jeito da
              página.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Estilo do site">
            {ESTILOS_DE_SITE.map((opcao) => {
              const marcado = opcao.id === estilo;
              return (
                <button
                  key={opcao.id}
                  type="button"
                  role="radio"
                  aria-checked={marcado}
                  onClick={() => setEstilo(opcao.id)}
                  className={cn(
                    "group overflow-hidden rounded-xl border bg-card text-left transition-all",
                    marcado
                      ? "border-primary ring-2 ring-primary/40"
                      : "hover:border-primary/50",
                  )}
                >
                  <div className="relative overflow-hidden border-b">
                    <Image
                      src={`/estilos/${opcao.id}.webp`}
                      alt={`Exemplo do estilo ${opcao.nome}`}
                      width={480}
                      height={320}
                      className="h-auto w-full transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    {marcado && (
                      <span className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
                        <Check className="size-4" />
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="font-semibold">{opcao.nome}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{opcao.resumo}</p>
                  </div>
                </button>
              );
            })}
          </div>
          <DialogFooter className="items-center gap-2 sm:justify-between">
            <p className="text-xs text-muted-foreground">Usa 1 crédito de site.</p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setEscolhendo(false)}>
                Cancelar
              </Button>
              <Button onClick={gerar}>
                <Sparkles /> Gerar neste estilo
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
              Isso pode levar até 4 minutos. Não feche esta página.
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
