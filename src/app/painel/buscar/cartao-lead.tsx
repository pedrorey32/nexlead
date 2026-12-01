// Cartão com as informações de contato de um comércio encontrado.
import { Clock, ExternalLink, MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Lead } from "@/lib/google-places";

// Mensagem que já vem escrita quando o usuário clica em "WhatsApp".
function mensagemDeAbordagem(nome: string) {
  return `Olá, tudo bem? Encontrei o ${nome} no Google Maps e vi que vocês ainda não têm um site. Posso te mostrar uma ideia de site que preparei para vocês?`;
}

export function CartaoLead({ lead }: { lead: Lead }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg">{lead.nome}</CardTitle>
          {lead.abertoAgora !== null && (
            <Badge variant={lead.abertoAgora ? "default" : "secondary"}>
              {lead.abertoAgora ? "Aberto agora" : "Fechado agora"}
            </Badge>
          )}
        </div>
        <CardDescription className="flex flex-wrap items-center gap-2">
          {lead.categoria && <span>{lead.categoria}</span>}
          {lead.avaliacao !== null && (
            <span className="flex items-center gap-1">
              <Star className="size-4 fill-yellow-400 text-yellow-400" />
              {lead.avaliacao.toFixed(1)} ({lead.totalAvaliacoes} avaliações)
            </span>
          )}
          {lead.redeSocial && (
            <Badge variant="outline">Só tem {lead.redeSocial.nome}</Badge>
          )}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-2 text-sm">
        <p className="flex items-start gap-2">
          <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          {lead.telefone ?? <span className="text-muted-foreground">Sem telefone</span>}
          {lead.whatsapp && <Badge variant="secondary">Celular</Badge>}
        </p>
        {lead.endereco && (
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            {lead.endereco}
          </p>
        )}
        {lead.horarios.length > 0 && (
          <details className="group">
            <summary className="flex cursor-pointer items-center gap-2 text-muted-foreground hover:text-foreground">
              <Clock className="size-4 shrink-0" />
              Horários de funcionamento
            </summary>
            <ul className="mt-2 ml-6 flex flex-col gap-0.5 text-muted-foreground">
              {lead.horarios.map((linha) => (
                <li key={linha} className="first-letter:uppercase">
                  {linha}
                </li>
              ))}
            </ul>
          </details>
        )}
      </CardContent>

      <CardFooter className="flex flex-wrap gap-2">
        {lead.whatsapp && (
          <Button size="sm" asChild>
            <a
              href={`https://wa.me/${lead.whatsapp}?text=${encodeURIComponent(mensagemDeAbordagem(lead.nome))}`}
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
              <MapPin /> Ver no Maps
            </a>
          </Button>
        )}
        {lead.redeSocial && (
          <Button size="sm" variant="ghost" asChild>
            <a href={lead.redeSocial.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink /> {lead.redeSocial.nome}
            </a>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
