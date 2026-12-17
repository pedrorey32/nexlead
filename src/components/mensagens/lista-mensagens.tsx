"use client";

// Lista de mensagens prontas, separadas por etapa da conversa.
// Cada mensagem já aparece com o nome do comércio preenchido e tem os
// botões "Copiar" e "Enviar no WhatsApp".
// Usada na página "Mensagens prontas" e nos detalhes de um lead.
import { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  ETAPAS_DA_CONVERSA,
  linkWhatsappComTexto,
  MODELOS_DE_MENSAGEM,
  preencherMensagem,
  type EtapaConversa,
} from "@/lib/mensagens";
import { cn } from "@/lib/utils";

export function ListaMensagens({
  comercio,
  seuNome,
  nicho,
  whatsapp,
  compacta = false,
  veioDoInstagram = false,
}: {
  comercio: string;
  seuNome: string;
  nicho?: string | null;
  whatsapp?: string | null; // se tiver, "Enviar" abre a conversa direto com o comércio
  compacta?: boolean; // true = uma coluna só (para caber numa janela)
  veioDoInstagram?: boolean; // cliente adicionado pelo print do Instagram
}) {
  const [etapa, setEtapa] = useState<EtapaConversa>("primeiro-contato");
  const [copiado, setCopiado] = useState<string | null>(null);

  const modelos = MODELOS_DE_MENSAGEM.filter(
    (modelo) =>
      modelo.etapa === etapa &&
      // O "elogio" fala da nota no Google, que não temos para quem veio do Instagram.
      !(veioDoInstagram && modelo.id === "elogio"),
  );

  async function copiar(id: string, texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(id);
      toast.success("Mensagem copiada! Agora é só colar no WhatsApp.");
      setTimeout(() => setCopiado((atual) => (atual === id ? null : atual)), 2000);
    } catch {
      toast.error("Não foi possível copiar. Selecione o texto e copie manualmente.");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Abas das etapas */}
      <div className="flex flex-wrap gap-2">
        {ETAPAS_DA_CONVERSA.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setEtapa(item.id)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
              etapa === item.id
                ? "border-primary bg-primary/15 text-foreground"
                : "text-muted-foreground hover:border-primary/50 hover:text-foreground",
            )}
          >
            {item.emoji} {item.nome}
          </button>
        ))}
      </div>

      {/* Cartões das mensagens */}
      <div className={cn("grid gap-4", !compacta && "lg:grid-cols-2")}>
        {modelos.map((modelo) => {
          const texto = preencherMensagem(modelo.texto, { comercio, seuNome, nicho, veioDoInstagram });
          return (
            <article key={modelo.id} className="flex flex-col rounded-xl border bg-card p-4">
              <h3 className="font-bold">{modelo.titulo}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">{modelo.quandoUsar}</p>

              {/* Texto no estilo "balão do WhatsApp" */}
              <p className="mt-3 flex-1 rounded-lg rounded-tl-none bg-success/10 p-3 text-sm leading-relaxed whitespace-pre-line ring-1 ring-success/20">
                {texto}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => copiar(modelo.id, texto)}>
                  {copiado === modelo.id ? <Check /> : <Copy />}
                  {copiado === modelo.id ? "Copiado!" : "Copiar"}
                </Button>
                <Button
                  size="sm"
                  asChild
                  className="bg-success text-success-foreground hover:bg-success/90"
                >
                  <a href={linkWhatsappComTexto(texto, whatsapp)} target="_blank" rel="noopener noreferrer">
                    <MessageCircle /> Enviar no WhatsApp
                  </a>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
