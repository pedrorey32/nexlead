// Cartão de um plano (nome, preço, recursos e botão).
// Usado na página inicial e na tela de assinatura do painel.
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Plano } from "@/config/planos";
import { cn } from "@/lib/utils";

export function CartaoPlano({
  plano,
  botao,
}: {
  plano: Plano;
  botao: React.ReactNode; // o botão de ação (cada página decide o que ele faz)
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col rounded-2xl border bg-card p-6",
        plano.destaque &&
          "border-primary/60 shadow-2xl shadow-primary/10 ring-1 ring-primary/30",
      )}
    >
      {plano.destaque && <Badge className="absolute -top-3 left-6">Mais popular</Badge>}
      <h3 className="text-lg font-bold">{plano.nome}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{plano.descricao}</p>
      <p className="mt-5 flex items-baseline gap-1.5">
        <span className="text-4xl font-extrabold tracking-tight">{plano.preco}</span>
        <span className="text-sm text-muted-foreground">{plano.periodo}</span>
      </p>
      <div className="mt-6">{botao}</div>
      <ul className="mt-6 flex flex-col gap-3 border-t pt-6 text-sm">
        {plano.recursos.map((recurso) => (
          <li key={recurso} className="flex gap-2.5">
            <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
              <Check className="size-3" />
            </span>
            <span className="text-muted-foreground">{recurso}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
