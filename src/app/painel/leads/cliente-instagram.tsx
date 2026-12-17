"use client";

// Janela "Adicionar pelo Instagram":
// 1) o assinante cola (Ctrl+V), arrasta ou escolhe o print do perfil;
// 2) a IA lê o print (rota /api/leads/print);
// 3) ele confere os dados e salva. Depois é só gerar a prévia do site.
import { useCallback, useEffect, useRef, useState } from "react";
import { AtSign, ImageUp, Loader2, Plus, RotateCcw, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { LeituraDoPrint } from "@/lib/instagram";
import type { LeadSalvo } from "@/lib/leads";
import { reduzirFoto } from "@/lib/reduzir-foto";
import { cn } from "@/lib/utils";
import { criarLeadDoInstagram } from "./actions";

export function ClienteInstagram({ aoCriar }: { aoCriar: (lead: LeadSalvo) => void }) {
  const [aberto, setAberto] = useState(false);
  const [lendo, setLendo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const [leitura, setLeitura] = useState<LeituraDoPrint | null>(null);
  const campoArquivo = useRef<HTMLInputElement>(null);
  // Evita enviar dois prints ao mesmo tempo (ex.: apertar Ctrl+V duas vezes).
  const ocupado = useRef(false);

  const enviarPrint = useCallback(async (arquivo: File | null | undefined) => {
    if (!arquivo || ocupado.current) return;
    if (!arquivo.type.startsWith("image/")) {
      toast.error("Envie uma imagem: o print do perfil.");
      return;
    }
    ocupado.current = true;
    setLendo(true);
    try {
      const corpo = new FormData();
      corpo.append("print", await reduzirFoto(arquivo), "print.jpg");
      const resposta = await fetch("/api/leads/print", { method: "POST", body: corpo });
      const dados = await resposta.json().catch(() => ({}));
      if (!resposta.ok || !dados.leitura) {
        toast.error(dados.erro ?? "Não foi possível ler o print.");
        return;
      }
      setLeitura(dados.leitura);
    } catch {
      toast.error("Não foi possível enviar o print. Confira a imagem e a sua internet.");
    } finally {
      ocupado.current = false;
      setLendo(false);
    }
  }, []);

  // Ctrl+V em qualquer lugar da janela, enquanto espera o print.
  useEffect(() => {
    if (!aberto || leitura) return;
    function colar(evento: ClipboardEvent) {
      const imagem = [...(evento.clipboardData?.files ?? [])].find((a) => a.type.startsWith("image/"));
      if (!imagem) return;
      evento.preventDefault();
      enviarPrint(imagem);
    }
    window.addEventListener("paste", colar);
    return () => window.removeEventListener("paste", colar);
  }, [aberto, leitura, enviarPrint]);

  async function salvar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const campos = new FormData(evento.currentTarget);
    const campo = (nome: string) => String(campos.get(nome) ?? "");
    setSalvando(true);
    const resposta = await criarLeadDoInstagram({
      nome: campo("nome"),
      profissao: campo("profissao"),
      arroba: campo("arroba"),
      telefone: campo("telefone"),
      local: campo("local"),
      servicos: campo("servicos").split("\n"),
      bio: campo("bio"),
      cor: leitura?.cor ?? null,
    });
    setSalvando(false);
    if (!resposta.ok) {
      toast.error(resposta.erro);
      return;
    }
    toast.success("Cliente adicionado! Agora é só gerar a prévia do site.");
    setAberto(false);
    setLeitura(null);
    if (resposta.dados) aoCriar(resposta.dados);
  }

  return (
    <Dialog
      open={aberto}
      onOpenChange={(abrir) => {
        if (lendo || salvando) return; // não fecha no meio do trabalho
        setAberto(abrir);
        if (!abrir) setLeitura(null);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <AtSign /> Adicionar pelo Instagram
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{leitura ? "Confira os dados" : "Adicionar pelo Instagram"}</DialogTitle>
          <DialogDescription>
            {leitura
              ? "A IA pode errar. Compare com o perfil, principalmente o WhatsApp."
              : "Envie o print do perfil e a IA preenche os dados para você. Não gasta crédito."}
          </DialogDescription>
        </DialogHeader>

        {!leitura ? (
          <>
            {/* ---------- Área para colar, arrastar ou escolher o print ---------- */}
            <button
              type="button"
              disabled={lendo}
              onClick={() => campoArquivo.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setArrastando(true);
              }}
              onDragLeave={() => setArrastando(false)}
              onDrop={(e) => {
                e.preventDefault();
                setArrastando(false);
                enviarPrint(e.dataTransfer.files[0]);
              }}
              className={cn(
                "flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition-colors hover:border-primary/60 hover:bg-primary/5",
                arrastando && "border-primary bg-primary/10",
              )}
            >
              {lendo ? (
                <>
                  <Loader2 className="size-8 animate-spin text-primary" />
                  <span className="font-semibold">Lendo o perfil…</span>
                  <span className="text-sm text-muted-foreground">Leva alguns segundos.</span>
                </>
              ) : (
                <>
                  <ImageUp className="size-8 text-primary" />
                  <span className="font-semibold">
                    <span className="hidden sm:inline">Cole o print aqui com Ctrl + V</span>
                    <span className="sm:hidden">Toque para escolher o print</span>
                  </span>
                  <span className="hidden text-sm text-muted-foreground sm:inline">
                    ou clique para escolher a imagem
                  </span>
                </>
              )}
            </button>
            <input
              ref={campoArquivo}
              type="file"
              accept="image/*"
              className="hidden"
              aria-label="Print do perfil do Instagram"
              onChange={(e) => {
                enviarPrint(e.target.files?.[0]);
                e.target.value = ""; // permite escolher o mesmo arquivo de novo
              }}
            />
            <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
              <li>
                <strong className="text-foreground">No computador:</strong> abra o perfil, aperte
                Windows + Shift + S, selecione a tela e cole aqui.
              </li>
              <li>
                <strong className="text-foreground">O que mostrar:</strong> o nome, a bio inteira
                (toque em &quot;mais&quot;) e os primeiros posts, que dão as cores da prévia.
              </li>
              <li>O print é usado só para ler os dados e não fica guardado no NexLead.</li>
            </ul>
          </>
        ) : (
          /* ---------- Conferência dos dados lidos ---------- */
          <form onSubmit={salvar} className="flex flex-col gap-4">
            {leitura.linkDaBio && (
              <p className="flex gap-2 rounded-lg bg-amber-500/15 p-3 text-sm text-amber-400">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                <span className="min-w-0 break-words">
                  A bio tem um link: <strong>{leitura.linkDaBio}</strong>. Veja se a pessoa já não
                  tem um site antes de oferecer.
                </span>
              </p>
            )}
            <Campo id="nome" rotulo="Nome *" valor={leitura.nome} maximo={120} obrigatorio />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo id="profissao" rotulo="Profissão" valor={leitura.profissao} maximo={120} exemplo="Ex.: Nail designer" />
              <Campo id="arroba" rotulo="@ do Instagram" valor={leitura.arroba} maximo={100} exemplo="Ex.: ana.unhas" />
              <Campo id="telefone" rotulo="WhatsApp" valor={leitura.telefone} maximo={40} exemplo="Não apareceu no print" tipo="tel" />
              <Campo id="local" rotulo="Cidade ou endereço" valor={leitura.local} maximo={300} exemplo="Ex.: Santo André, SP" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="ig-servicos">Serviços (um por linha)</Label>
              <Textarea
                id="ig-servicos"
                name="servicos"
                rows={4}
                maxLength={700}
                defaultValue={leitura.servicos.join("\n")}
                placeholder="Se ficar vazio, a prévia usa serviços comuns da profissão"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="ig-bio">Bio</Label>
              <Textarea id="ig-bio" name="bio" rows={3} maxLength={600} defaultValue={leitura.bio ?? ""} />
            </div>
            {leitura.cor && (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="size-5 rounded-full border" style={{ backgroundColor: leitura.cor }} />
                Cor do perfil, que a prévia vai usar.
              </p>
            )}
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" disabled={salvando} onClick={() => setLeitura(null)}>
                <RotateCcw /> Outro print
              </Button>
              <Button type="submit" disabled={salvando}>
                {salvando ? <Loader2 className="animate-spin" /> : <Plus />} Salvar cliente
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

// Um campo de texto com título.
function Campo({
  id,
  rotulo,
  valor,
  maximo,
  exemplo,
  obrigatorio,
  tipo = "text",
}: {
  id: string;
  rotulo: string;
  valor: string | null;
  maximo: number;
  exemplo?: string;
  obrigatorio?: boolean;
  tipo?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`ig-${id}`}>{rotulo}</Label>
      <Input
        id={`ig-${id}`}
        name={id}
        type={tipo}
        defaultValue={valor ?? ""}
        maxLength={maximo}
        placeholder={exemplo}
        required={obrigatorio}
      />
    </div>
  );
}
