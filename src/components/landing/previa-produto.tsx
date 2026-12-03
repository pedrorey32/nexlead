// "Print" ilustrativo do NexLead, mostrado no topo da página inicial.
// É só desenho (HTML), não usa dados reais. Os nomes dos comércios são fictícios.
import { MapPin, MessageCircle, Phone, Search, Sparkles, Star } from "lucide-react";

const LEADS_DE_EXEMPLO = [
  { nome: "Barbearia Navalha Fina", nota: "4,8", avaliacoes: 132, inicial: "B" },
  { nome: "Studio Corte & Estilo", nota: "4,6", avaliacoes: 87, inicial: "S" },
];

export function PreviaProduto() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      {/* Brilho roxo atrás do cartão */}
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-primary/20 blur-3xl" />

      <div className="rounded-2xl border bg-card p-4 shadow-2xl shadow-primary/10">
        {/* Barra de busca */}
        <div className="flex items-center gap-2 rounded-xl border bg-muted/50 px-3 py-2.5 text-sm">
          <Search className="size-4 text-muted-foreground" />
          <span className="font-medium">Barbearia</span>
          <span className="text-muted-foreground">em Moema, São Paulo</span>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">7 sem site</span> de 20
          comércios analisados
        </p>

        {/* Cartões de lead */}
        <div className="mt-3 flex flex-col gap-3">
          {LEADS_DE_EXEMPLO.map((lead) => (
            <div key={lead.nome} className="rounded-xl border p-3">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary font-bold text-secondary-foreground">
                  {lead.inicial}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-semibold">{lead.nome}</p>
                    <span className="rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
                      Sem site
                    </span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                    {lead.nota} ({lead.avaliacoes}) · <Phone className="size-3" /> Celular ·{" "}
                    <MapPin className="size-3" /> Moema
                  </p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <span className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary py-1.5 text-xs font-semibold text-primary-foreground">
                  <Sparkles className="size-3.5" /> Gerar site
                </span>
                <span className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs font-semibold">
                  <MessageCircle className="size-3.5" /> WhatsApp
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mini "site gerado" flutuando ao lado */}
      <div className="absolute -right-4 -bottom-8 hidden w-44 rotate-3 rounded-xl border bg-card p-2 shadow-xl sm:block">
        <div className="h-16 rounded-lg bg-gradient-to-br from-zinc-800 to-zinc-950 p-2">
          <div className="h-1.5 w-16 rounded bg-white/80" />
          <div className="mt-1.5 h-1 w-24 rounded bg-white/40" />
          <div className="mt-3 h-3 w-12 rounded bg-amber-400" />
        </div>
        <div className="mt-2 grid grid-cols-3 gap-1">
          <div className="h-6 rounded bg-muted" />
          <div className="h-6 rounded bg-muted" />
          <div className="h-6 rounded bg-muted" />
        </div>
        <p className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-primary">
          <Sparkles className="size-3" /> Site pronto em minutos
        </p>
      </div>
    </div>
  );
}
