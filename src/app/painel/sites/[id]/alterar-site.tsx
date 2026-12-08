"use client";

// Quadro "Fazer alterações": o usuário descreve a mudança (textos, cores,
// seções...), pode enviar fotos do estabelecimento, e a IA altera o site.
// 3 alterações grátis por site; depois, cada uma usa 1 crédito de site.
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Undo2, Wand2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { desfazerAlteracao } from "../actions";

const ALTERACOES_GRATIS = 3;
const MAXIMO_DE_FOTOS = 6;

// Ideias prontas: clicando, o texto entra na caixa para a pessoa completar.
const SUGESTOES = [
  "Mude as cores principais para ",
  "Troque o título do topo para: ",
  "Coloque as fotos em uma galeria",
  "Use a primeira foto no topo do site",
  "Adicione estes serviços: ",
  "Remova a seção de ",
];

// Diminui a foto no navegador (máx. 1600 px, JPG) antes de enviar:
// fica rápido de enviar e leve para o site abrir no celular.
async function reduzirFoto(arquivo: File): Promise<Blob> {
  const imagem = await createImageBitmap(arquivo);
  const escala = Math.min(1, 1600 / Math.max(imagem.width, imagem.height));
  const tela = document.createElement("canvas");
  tela.width = Math.round(imagem.width * escala);
  tela.height = Math.round(imagem.height * escala);
  tela.getContext("2d")?.drawImage(imagem, 0, 0, tela.width, tela.height);
  imagem.close();
  return new Promise((pronto, falhou) =>
    tela.toBlob((blob) => (blob ? pronto(blob) : falhou(new Error("foto"))), "image/jpeg", 0.85),
  );
}

export function AlterarSite({
  idSite,
  alteracoesUsadas,
  temVersaoAnterior,
}: {
  idSite: string;
  alteracoesUsadas: number;
  temVersaoAnterior: boolean;
}) {
  const router = useRouter();
  const seletorDeFotos = useRef<HTMLInputElement>(null);
  const [aberto, setAberto] = useState(false);
  const [pedido, setPedido] = useState("");
  const [fotos, setFotos] = useState<string[]>([]); // links das fotos já enviadas
  const [enviandoFotos, setEnviandoFotos] = useState(false);
  const [alterando, setAlterando] = useState(false);
  const [desfazendo, setDesfazendo] = useState(false);

  const gratisRestantes = Math.max(0, ALTERACOES_GRATIS - alteracoesUsadas);

  // Envia as fotos escolhidas, uma por vez.
  async function escolherFotos(evento: React.ChangeEvent<HTMLInputElement>) {
    const escolhidas = Array.from(evento.target.files ?? []);
    evento.target.value = ""; // permite escolher a mesma foto de novo
    const espaco = MAXIMO_DE_FOTOS - fotos.length;
    if (escolhidas.length > espaco) {
      toast.error(`Você pode enviar até ${MAXIMO_DE_FOTOS} fotos por alteração.`);
    }

    setEnviandoFotos(true);
    for (const arquivo of escolhidas.slice(0, espaco)) {
      try {
        const formulario = new FormData();
        formulario.append("foto", await reduzirFoto(arquivo), "foto.jpg");
        const resposta = await fetch("/api/sites/foto", { method: "POST", body: formulario });
        const dados = await resposta.json().catch(() => ({}));
        if (!resposta.ok) {
          toast.error(dados.erro ?? `Não foi possível enviar "${arquivo.name}".`);
          continue;
        }
        setFotos((atuais) => [...atuais, dados.url]);
      } catch {
        toast.error(`Não foi possível ler "${arquivo.name}". Tente uma foto em JPG ou PNG.`);
      }
    }
    setEnviandoFotos(false);
  }

  async function aplicar() {
    if (pedido.trim().length < 3) {
      toast.error("Descreva o que você quer mudar no site.");
      return;
    }
    if (
      gratisRestantes === 0 &&
      !window.confirm("Você já usou as 3 alterações grátis deste site. Esta alteração vai usar 1 crédito de site. Continuar?")
    ) {
      return;
    }

    setAlterando(true);
    try {
      const resposta = await fetch("/api/sites/alterar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId: idSite, pedido, fotos }),
      });
      const dados = await resposta.json().catch(() => ({}));
      if (!resposta.ok) {
        toast.error(dados.erro ?? "Não foi possível alterar o site.");
        return;
      }
      toast.success(dados.resumo || "Site alterado! ✨");
      setPedido("");
      setFotos([]);
      router.refresh(); // mostra o site alterado (e atualiza os créditos no menu)
    } catch {
      toast.error("Sem conexão. Confira sua internet e tente de novo.");
    } finally {
      setAlterando(false);
    }
  }

  async function desfazer() {
    if (!window.confirm("Voltar para a versão anterior do site?")) return;
    setDesfazendo(true);
    const resposta = await desfazerAlteracao(idSite);
    setDesfazendo(false);
    if (!resposta.ok) {
      toast.error(resposta.erro);
      return;
    }
    toast.success("Pronto! O site voltou para a versão anterior.");
    router.refresh();
  }

  return (
    <section className="rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Wand2 className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="flex flex-wrap items-center gap-2 font-bold">
            Fazer alterações
            <Badge className={gratisRestantes > 0 ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"}>
              {gratisRestantes > 0
                ? `${gratisRestantes} de ${ALTERACOES_GRATIS} grátis`
                : "1 crédito de site por alteração"}
            </Badge>
          </h2>
          <p className="text-sm text-muted-foreground">
            O comércio pediu um ajuste? Escreva o que mudar (textos, cores, serviços...) e envie
            fotos do estabelecimento. A IA altera o site para você.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {temVersaoAnterior && (
            <Button variant="ghost" size="sm" onClick={desfazer} disabled={desfazendo || alterando}>
              {desfazendo ? <Loader2 className="animate-spin" /> : <Undo2 />}
              Desfazer última alteração
            </Button>
          )}
          {!aberto && (
            <Button size="sm" onClick={() => setAberto(true)}>
              <Wand2 /> Fazer alterações
            </Button>
          )}
        </div>
      </div>

      {aberto && (
        <div className="mt-4 flex flex-col gap-4">
          <Textarea
            value={pedido}
            onChange={(e) => setPedido(e.target.value)}
            maxLength={1500}
            rows={4}
            placeholder={'Ex.: "Mude as cores para verde e branco e troque o título para Barbearia do Zé, desde 1998"'}
          />

          {/* Ideias prontas */}
          <div className="flex flex-wrap gap-2">
            {SUGESTOES.map((sugestao) => (
              <button
                key={sugestao}
                type="button"
                onClick={() => setPedido((atual) => (atual ? `${atual.trimEnd()}\n${sugestao}` : sugestao))}
                className="rounded-full border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                {sugestao.replace(/[:\s]+$/, "")}…
              </button>
            ))}
          </div>

          {/* Fotos */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              {fotos.map((url) => (
                <div key={url} className="group relative size-20 overflow-hidden rounded-lg border">
                  {/* eslint-disable-next-line @next/next/no-img-element -- miniatura simples de foto enviada */}
                  <img src={url} alt="Foto enviada" className="size-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setFotos((atuais) => atuais.filter((item) => item !== url))}
                    className="absolute top-1 right-1 rounded-full bg-background/80 p-0.5"
                    aria-label="Tirar esta foto"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ))}
              {fotos.length < MAXIMO_DE_FOTOS && (
                <button
                  type="button"
                  onClick={() => seletorDeFotos.current?.click()}
                  disabled={enviandoFotos}
                  className="flex size-20 flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  {enviandoFotos ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
                  {enviandoFotos ? "Enviando" : "Fotos"}
                </button>
              )}
            </div>
            <input
              ref={seletorDeFotos}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              hidden
              onChange={escolherFotos}
            />
            <p className="text-xs text-muted-foreground">
              Opcional: até {MAXIMO_DE_FOTOS} fotos (fachada, ambiente, trabalhos). Diga no pedido onde
              quer cada uma, ou a IA monta uma galeria.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={aplicar} disabled={alterando || enviandoFotos}>
              {alterando ? <Loader2 className="animate-spin" /> : <Wand2 />}
              Aplicar alteração
            </Button>
            <Button variant="ghost" onClick={() => setAberto(false)} disabled={alterando}>
              Cancelar
            </Button>
            <span className="text-xs text-muted-foreground">
              {gratisRestantes > 0
                ? "Esta alteração é grátis."
                : "Esta alteração usa 1 crédito de site."}{" "}
              Se não gostar, dá para desfazer.
            </span>
          </div>
        </div>
      )}

      {/* Janela de espera (não dá para fechar enquanto a IA trabalha) */}
      <Dialog open={alterando}>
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
                <Wand2 className="size-8" />
              </span>
            </span>
            <DialogTitle className="text-xl">Alterando o site...</DialogTitle>
            <DialogDescription>
              A IA está aplicando o seu pedido. Costuma levar até 1 minuto. Não feche esta página.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </section>
  );
}
