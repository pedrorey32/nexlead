// Cartão com as informações de contato de um comércio encontrado.
import {
  Clock,
  ExternalLink,
  Flame,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { BotaoGerarSite } from "@/components/sites/botao-gerar-site";
import { Skeleton } from "@/components/ui/skeleton";
import type { Lead } from "@/lib/google-places";
import { linkWhatsapp } from "@/lib/leads";
import { salvarLeadDaBusca } from "../leads/actions";
import { BotaoSalvarLead } from "./botao-salvar-lead";

// "Lead quente": comércio bem avaliado e com bastante movimento.
// Tem clientes e reputação, mas ainda não tem site — ótima oportunidade.
function ehLeadQuente(lead: Lead) {
  return (lead.avaliacao ?? 0) >= 4.5 && lead.totalAvaliacoes >= 30;
}

export function CartaoLead({
  lead,
  salvo,
  aoSalvar,
}: {
  lead: Lead;
  salvo: boolean; // já está em "Meus leads"?
  aoSalvar: (id: string) => void;
}) {
  const quente = ehLeadQuente(lead);

  return (
    <Card className="gap-4 transition-shadow hover:shadow-md">
      <CardHeader className="gap-0">
        <div className="flex items-start gap-3">
          {/* "Avatar" com a inicial do comércio */}
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-lg font-bold text-secondary-foreground">
            {lead.nome.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="leading-tight font-bold">{lead.nome}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              {lead.categoria && <span>{lead.categoria}</span>}
              {lead.avaliacao !== null && (
                <span className="flex items-center gap-1">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  <strong className="text-foreground">{lead.avaliacao.toFixed(1)}</strong>(
                  {lead.totalAvaliacoes})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Selos */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {quente && (
            <Badge className="gap-1 bg-orange-500/15 text-orange-400">
              <Flame /> Cliente quente
            </Badge>
          )}
          {lead.abertoAgora !== null && (
            <Badge
              variant="outline"
              className={lead.abertoAgora ? "border-success/30 text-success" : "text-muted-foreground"}
            >
              <span
                className={`size-1.5 rounded-full ${lead.abertoAgora ? "bg-success" : "bg-muted-foreground"}`}
              />
              {lead.abertoAgora ? "Aberto agora" : "Fechado agora"}
            </Badge>
          )}
          {lead.redeSocial ? (
            <Badge variant="secondary">Só tem {lead.redeSocial.nome}</Badge>
          ) : (
            <Badge variant="secondary">Sem site</Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-2 text-sm">
        <p className="flex items-center gap-2">
          <Phone className="size-4 shrink-0 text-muted-foreground" />
          {lead.telefone ?? <span className="text-muted-foreground">Sem telefone</span>}
          {lead.whatsapp && (
            <span className="rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
              Celular
            </span>
          )}
        </p>
        {lead.endereco && (
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <span className="text-muted-foreground">{lead.endereco}</span>
          </p>
        )}
        {lead.horarios.length > 0 && (
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-muted-foreground hover:text-foreground">
              <Clock className="size-4 shrink-0" />
              Horários de funcionamento
              <span className="text-xs transition-transform group-open:rotate-180">▾</span>
            </summary>
            <ul className="mt-2 ml-6 flex flex-col gap-0.5 rounded-lg bg-muted/60 p-2 text-xs text-muted-foreground">
              {lead.horarios.map((linha) => (
                <li key={linha} className="first-letter:uppercase">
                  {linha}
                </li>
              ))}
            </ul>
          </details>
        )}
      </CardContent>

      <CardFooter className="mt-auto flex flex-col gap-2 border-t pt-4">
        {/* Gerar site: salva o lead (se ainda não estiver salvo) e cria o site */}
        <div className="grid w-full gap-2 sm:grid-cols-2">
          <BotaoGerarSite
            nomeComercio={lead.nome}
            placeId={lead.id}
            antesDeGerar={async () => {
              if (salvo) return true;
              const resposta = await salvarLeadDaBusca(lead);
              if (!resposta.ok) {
                toast.error(resposta.erro);
                return false;
              }
              aoSalvar(lead.id);
              return true;
            }}
          />
          <BotaoSalvarLead lead={lead} salvo={salvo} aoSalvar={aoSalvar} />
        </div>
        <div className="flex w-full flex-wrap gap-2 [&>*]:flex-1">
          {lead.whatsapp && (
            <Button size="sm" variant="outline" asChild className="border-success/40 text-success hover:bg-success/10 hover:text-success">
              <a
                href={linkWhatsapp(lead.whatsapp, lead.nome)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle /> WhatsApp
              </a>
            </Button>
          )}
          {lead.telefone && (
            <Button size="sm" variant="outline" asChild>
              <a href={`tel:${lead.telefone.replace(/[^\d+]/g, "")}`}>
                <Phone /> Ligar
              </a>
            </Button>
          )}
          {lead.linkMaps && (
            <Button size="sm" variant="outline" asChild>
              <a href={lead.linkMaps} target="_blank" rel="noopener noreferrer">
                <MapPin /> Maps
              </a>
            </Button>
          )}
          {lead.redeSocial && (
            <Button size="sm" variant="outline" asChild>
              <a href={lead.redeSocial.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink /> {lead.redeSocial.nome}
              </a>
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}

// Versão "esqueleto" do cartão, mostrada enquanto a busca carrega.
export function CartaoLeadCarregando() {
  return (
    <Card className="gap-4">
      <CardHeader className="gap-0">
        <div className="flex items-start gap-3">
          <Skeleton className="size-11 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
        <div className="mt-3 flex gap-1.5">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/5" />
      </CardContent>
      <CardFooter className="flex flex-col gap-2 border-t pt-4">
        <Skeleton className="h-9 w-full" />
        <div className="flex w-full gap-2">
          <Skeleton className="h-8 flex-1" />
          <Skeleton className="h-8 flex-1" />
          <Skeleton className="h-8 flex-1" />
        </div>
      </CardFooter>
    </Card>
  );
}
