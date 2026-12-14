"use client";

// Botão "Gerar site": primeiro abre uma janela para o assinante ESCOLHER o
// estilo do site (4 modelos, veja src/lib/gerador-site/estilos.ts). Depois pede
// ao servidor para criar o site e mostra o progresso (etapas, barra, tempo e
// dicas de venda; a IA leva 2 a 4 minutos). Quando termina, abre o site.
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

// Etapas mostradas enquanto o site é criado. "aPartirDe" = segundos desde o
// início em que a etapa começa. A IA leva de 2 a 4 minutos, então as etapas
// se espalham por esse tempo (antes passavam em 10 s e pareciam travadas).
const ETAPAS = [
  { frase: "Lendo as informações do comércio…", aPartirDe: 0 },
  { frase: "Escolhendo as cores e as fontes…", aPartirDe: 12 },
  { frase: "Planejando o layout no estilo escolhido…", aPartirDe: 35 },
  { frase: "Escrevendo os textos e os serviços…", aPartirDe: 70 },
  { frase: "Montando a versão para celular…", aPartirDe: 120 },
  { frase: "Dando os toques finais…", aPartirDe: 165 },
];

// Dicas de venda que vão trocando enquanto o assinante espera.
const DICAS = [
  "Mande o link do site pelo WhatsApp junto com um print da página: o dono vê na hora como ficou.",
  "Sites para comércios locais costumam ser vendidos entre R$ 300 e R$ 1.000.",
  "Ofereça manutenção mensal (trocar fotos, horários e preços): é uma renda que se repete todo mês.",
  "Antes de enviar, use \"Editar site\" para trocar as fotos pelas do próprio comércio.",
  "O melhor horário para chamar é quando o comércio está aberto, mas fora do horário de pico.",
  "Comece a conversa elogiando algo real do comércio, como a nota no Google.",
];

// Barra de progresso: sobe rápido no começo e vai desacelerando, sem chegar a
// 100% antes de o site ficar pronto (com 3 minutos fica em ~88%).
function calcularProgresso(segundos: number) {
  return Math.round(95 * (1 - Math.exp(-segundos / 70)));
}

// Mostra os segundos como "1:05".
function formatarTempo(segundos: number) {
  const minutos = Math.floor(segundos / 60);
  return `${minutos}:${String(segundos % 60).padStart(2, "0")}`;
}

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
  const [segundos, setSegundos] = useState(0); // tempo desde o início da geração

  // Enquanto gera: conta os segundos, mostra o tempo no título da aba e avisa
  // se o assinante tentar fechar ou recarregar a página.
  useEffect(() => {
    if (!gerando) return;
    const tituloOriginal = document.title;
    const inicio = Date.now();
    const relogio = setInterval(() => {
      const passou = Math.floor((Date.now() - inicio) / 1000);
      setSegundos(passou);
      document.title = `(${formatarTempo(passou)}) Criando site… | NexLead`;
    }, 1000);
    function avisarAoSair(evento: BeforeUnloadEvent) {
      evento.preventDefault(); // o navegador mostra "Sair do site?"
    }
    window.addEventListener("beforeunload", avisarAoSair);
    return () => {
      clearInterval(relogio);
      window.removeEventListener("beforeunload", avisarAoSair);
      document.title = tituloOriginal;
    };
  }, [gerando]);

  // Etapa atual = a última cujo horário de início já passou.
  const etapa = ETAPAS.findLastIndex((e) => segundos >= e.aPartirDe);
  const dica = DICAS[Math.floor(segundos / 12) % DICAS.length]; // troca a cada 12 s

  async function gerar() {
    setEscolhendo(false);
    setSegundos(0);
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
          : "Site criado com IA!",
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
              Costuma levar de 2 a 4 minutos. Não feche esta página.
            </DialogDescription>
          </DialogHeader>

          {/* Barra de progresso + tempo passado */}
          <div>
            <div
              className="h-2 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={calcularProgresso(segundos)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progresso da criação do site"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-1000 ease-linear"
                style={{ width: `${calcularProgresso(segundos)}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-xs text-muted-foreground tabular-nums">
              <span>{calcularProgresso(segundos)}%</span>
              <span>{formatarTempo(segundos)}</span>
            </div>
          </div>

          <ul className="flex flex-col gap-2 text-sm">
            {ETAPAS.map(({ frase }, indice) => (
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

          {/* Dica de venda (troca sozinha) */}
          <div className="rounded-lg border bg-muted/40 p-3 text-sm" aria-live="polite">
            <p className="font-medium text-primary">Dica enquanto espera</p>
            <p key={dica} className="mt-1 text-muted-foreground animate-in fade-in duration-500">
              {dica}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
