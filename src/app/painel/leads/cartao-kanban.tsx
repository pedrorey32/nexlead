"use client";

// Cartão pequeno de um lead dentro de uma coluna do quadro.
// Pode ser arrastado para outra coluna (no computador) ou clicado para abrir os detalhes.
import { CalendarClock, Hand, MessageCircle, Star } from "lucide-react";
import { formatarDataCurta, situacaoDoRetorno, type LeadSalvo } from "@/lib/leads";
import { cn } from "@/lib/utils";

export function CartaoKanban({
  lead,
  aoAbrir,
  aoComecarArrastar,
}: {
  lead: LeadSalvo;
  aoAbrir: () => void;
  aoComecarArrastar: (evento: React.DragEvent) => void;
}) {
  const retorno = situacaoDoRetorno(lead);

  return (
    <button
      type="button"
      draggable
      onDragStart={aoComecarArrastar}
      onClick={aoAbrir}
      className="group w-full cursor-grab rounded-xl border bg-card p-3 text-left shadow-sm transition-all hover:border-primary/50 hover:shadow-md active:cursor-grabbing"
    >
      <div className="flex items-start gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-sm font-bold text-secondary-foreground">
          {lead.nome.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{lead.nome}</p>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
            {lead.categoria ?? (lead.origem === "manual" ? "Adicionado à mão" : "Comércio")}
            {lead.avaliacao !== null && (
              <>
                <span>·</span>
                <Star className="size-3 fill-amber-400 text-amber-400" />
                {lead.avaliacao.toFixed(1)}
              </>
            )}
          </p>
        </div>
      </div>

      {/* Etiquetas: retorno, WhatsApp, valor */}
      <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-medium">
        {retorno && lead.retorno_em && (
          <span
            className={cn(
              "flex items-center gap-1 rounded-full px-2 py-0.5",
              retorno === "atrasado" && "bg-destructive/15 text-destructive",
              retorno === "hoje" && "bg-amber-500/15 text-amber-400",
              retorno === "futuro" && "bg-muted text-muted-foreground",
            )}
          >
            <CalendarClock className="size-3" />
            {retorno === "atrasado"
              ? `Atrasado (${formatarDataCurta(lead.retorno_em)})`
              : retorno === "hoje"
                ? "Retornar hoje"
                : `Retornar ${formatarDataCurta(lead.retorno_em)}`}
          </span>
        )}
        {lead.whatsapp && (
          <span className="flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-success">
            <MessageCircle className="size-3" /> WhatsApp
          </span>
        )}
        {lead.status === "fechado" && lead.valor_fechado !== null && (
          <span className="rounded-full bg-success/15 px-2 py-0.5 text-success">
            {lead.valor_fechado.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
          </span>
        )}
        {lead.anotacoes && (
          <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">📝 Nota</span>
        )}
      </div>

      <p className="mt-2 hidden items-center gap-1 text-[10px] text-muted-foreground/70 group-hover:flex">
        <Hand className="size-3" /> Arraste para mudar de etapa
      </p>
    </button>
  );
}
