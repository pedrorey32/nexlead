"use client";

// Quadro "Link para enviar ao comércio": cria um link público do site,
// copia, envia no WhatsApp (com mensagem pronta) e desativa.
import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Link2, Link2Off, Loader2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { linkWhatsappComTexto, MODELO_ENVIAR_LINK, preencherMensagem } from "@/lib/mensagens";
import { criarLinkPublico, desativarLinkPublico } from "../actions";

export function LinkPublico({
  idSite,
  nomeComercio,
  codigoInicial,
  whatsappDoComercio,
  seuNome,
}: {
  idSite: string;
  nomeComercio: string;
  codigoInicial: string | null;
  whatsappDoComercio: string | null;
  seuNome: string;
}) {
  const [codigo, setCodigo] = useState(codigoInicial);
  const [carregando, setCarregando] = useState(false);
  const [copiado, setCopiado] = useState(false);

  // Endereço do site aberto no navegador (ex.: "http://localhost:3000").
  // Só existe no navegador, por isso é lido depois que a página abre.
  const [origem, setOrigem] = useState("");
  useEffect(() => setOrigem(window.location.origin), []);

  // Endereço completo do link.
  const url = codigo ? `${origem}/s/${codigo}` : "";
  const mensagem = preencherMensagem(MODELO_ENVIAR_LINK.texto, {
    comercio: nomeComercio,
    seuNome,
    linkSite: url,
  });

  async function criar() {
    setCarregando(true);
    const resposta = await criarLinkPublico(idSite);
    setCarregando(false);
    if (!resposta.ok) {
      toast.error(resposta.erro);
      return;
    }
    setCodigo(resposta.dados ?? null);
    toast.success("Link criado! Agora é só enviar para o comércio.");
  }

  async function desativar() {
    if (!window.confirm("Desativar o link? Quem recebeu o link antigo não vai mais conseguir abrir o site.")) {
      return;
    }
    setCarregando(true);
    const resposta = await desativarLinkPublico(idSite);
    setCarregando(false);
    if (!resposta.ok) {
      toast.error(resposta.erro);
      return;
    }
    setCodigo(null);
    toast.success("Link desativado.");
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      toast.success("Link copiado!");
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      toast.error("Não foi possível copiar. Selecione o link e copie manualmente.");
    }
  }

  return (
    <section className="rounded-2xl border bg-card p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Link2 className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold">Link para enviar ao comércio</h2>
          <p className="text-sm text-muted-foreground">
            O dono do comércio abre o link no celular e vê o site pronto, sem baixar nada. A
            prévia no WhatsApp mostra o nome do comércio (e não o NexLead).
          </p>
        </div>
      </div>

      {!codigo ? (
        <Button onClick={criar} disabled={carregando} className="mt-4">
          {carregando ? <Loader2 className="animate-spin" /> : <Link2 />}
          Criar link do site
        </Button>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex gap-2">
            <Input value={url} readOnly onFocus={(e) => e.target.select()} className="font-mono text-xs" />
            <Button variant="outline" onClick={copiar} className="shrink-0">
              {copiado ? <Check /> : <Copy />}
              {copiado ? "Copiado!" : "Copiar"}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild className="bg-success text-success-foreground hover:bg-success/90">
              <a
                href={linkWhatsappComTexto(mensagem, whatsappDoComercio)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle />
                {whatsappDoComercio ? "Enviar para o comércio no WhatsApp" : "Enviar no WhatsApp"}
              </a>
            </Button>
            <Button variant="outline" asChild>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <ExternalLink /> Abrir link
              </a>
            </Button>
            <Button
              variant="ghost"
              onClick={desativar}
              disabled={carregando}
              className="text-muted-foreground hover:text-destructive"
            >
              <Link2Off /> Desativar link
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            O botão do WhatsApp já leva uma mensagem pronta com o link (você pode editar antes de
            enviar).
          </p>
        </div>
      )}
    </section>
  );
}
