"use client";

// Painel lateral com todos os detalhes de um lead: contato, etapa do funil,
// anotações, data de retorno e valor fechado. Abre ao clicar num cartão.
import { useState } from "react";
import {
  CalendarClock,
  Clock,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  MessageCircle,
  MessageSquareText,
  Phone,
  Save,
  Send,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { ListaMensagens } from "@/components/mensagens/lista-mensagens";
import { BotaoGerarSite } from "@/components/sites/botao-gerar-site";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { linkDirect } from "@/lib/instagram";
import {
  converterValorEmReais,
  hojeIso,
  linkWhatsapp,
  STATUS_DO_FUNIL,
  telefoneParaWhatsapp,
  type LeadSalvo,
  type StatusLead,
} from "@/lib/leads";
import { cn } from "@/lib/utils";
import { atualizarLead, excluirLead } from "./actions";

export function DetalhesLead({
  lead,
  seuNome,
  siteId,
  aoFechar,
  aoMudarStatus,
  aoAtualizar,
  aoExcluir,
}: {
  lead: LeadSalvo | null;
  seuNome: string;
  siteId?: string; // último site gerado para este lead
  aoFechar: () => void;
  aoMudarStatus: (id: string, status: StatusLead) => void;
  aoAtualizar: (lead: LeadSalvo) => void;
  aoExcluir: (id: string) => void;
}) {
  return (
    <Sheet open={lead !== null} onOpenChange={(aberto) => !aberto && aoFechar()}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-lg">
        {/* "key" recria o formulário quando outro lead é aberto */}
        {lead && (
          <ConteudoDetalhes
            key={lead.id}
            lead={lead}
            siteId={siteId}
            seuNome={seuNome}
            aoMudarStatus={aoMudarStatus}
            aoAtualizar={aoAtualizar}
            aoExcluir={aoExcluir}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function ConteudoDetalhes({
  lead,
  seuNome,
  siteId,
  aoMudarStatus,
  aoAtualizar,
  aoExcluir,
}: {
  lead: LeadSalvo;
  seuNome: string;
  siteId?: string;
  aoMudarStatus: (id: string, status: StatusLead) => void;
  aoAtualizar: (lead: LeadSalvo) => void;
  aoExcluir: (id: string) => void;
}) {
  // Campos editáveis
  const [telefone, setTelefone] = useState(lead.telefone ?? "");
  const [anotacoes, setAnotacoes] = useState(lead.anotacoes ?? "");
  const [retorno, setRetorno] = useState(lead.retorno_em ?? "");
  const valorComoTexto = (numero: number | null) =>
    numero !== null ? String(numero).replace(".", ",") : "";
  const [valor, setValor] = useState(valorComoTexto(lead.valor_fechado));
  const [salvando, setSalvando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [mensagensAbertas, setMensagensAbertas] = useState(false);

  // Se o valor mudar por fora (ex.: na janela "Quanto você cobrou?"),
  // atualiza o campo aqui também, sem perder as outras edições.
  const [valorDoBanco, setValorDoBanco] = useState(lead.valor_fechado);
  if (lead.valor_fechado !== valorDoBanco) {
    setValorDoBanco(lead.valor_fechado);
    setValor(valorComoTexto(lead.valor_fechado));
  }

  const whatsapp = telefoneParaWhatsapp(telefone) ?? lead.whatsapp;
  const veioDoInstagram = lead.perfil_instagram !== null;
  const direct = linkDirect(lead.rede_social_url); // conversa no Instagram

  async function salvar() {
    const valorNumero = converterValorEmReais(valor); // "1.500,50" -> 1500.5
    if (valorNumero !== null && (Number.isNaN(valorNumero) || valorNumero < 0)) {
      toast.error("Valor inválido. Use só números, ex.: 500 ou 1.200,00");
      return;
    }

    setSalvando(true);
    const resposta = await atualizarLead(lead.id, {
      telefone,
      anotacoes,
      retorno_em: retorno || null,
      valor_fechado: valorNumero,
    });
    setSalvando(false);

    if (!resposta.ok) {
      toast.error(resposta.erro);
      return;
    }
    aoAtualizar({
      ...lead,
      telefone: telefone.trim() || null,
      whatsapp: telefoneParaWhatsapp(telefone),
      anotacoes: anotacoes.trim() || null,
      retorno_em: retorno || null,
      valor_fechado: valorNumero,
    });
    toast.success("Alterações salvas!");
  }

  async function excluir() {
    if (!window.confirm(`Excluir "${lead.nome}" dos seus clientes? Isso não pode ser desfeito.`)) {
      return;
    }
    setExcluindo(true);
    const resposta = await excluirLead(lead.id);
    setExcluindo(false);
    if (!resposta.ok) {
      toast.error(resposta.erro);
      return;
    }
    aoExcluir(lead.id);
    toast.success("Cliente excluído.");
  }

  // Atalhos de data para o retorno.
  function retornarEm(dias: number) {
    const data = new Date(`${hojeIso()}T12:00:00`);
    data.setDate(data.getDate() + dias);
    setRetorno(data.toISOString().slice(0, 10));
  }

  return (
    <>
      <SheetHeader className="border-b pb-5">
        <div className="flex items-start gap-3 pr-8">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-xl font-bold text-secondary-foreground">
            {lead.nome.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <SheetTitle className="text-lg leading-tight">{lead.nome}</SheetTitle>
            <SheetDescription className="mt-1 flex flex-wrap items-center gap-x-2">
              {lead.categoria ?? (lead.origem === "manual" ? "Adicionado à mão" : "Comércio")}
              {lead.avaliacao !== null && (
                <span className="flex items-center gap-1">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  {lead.avaliacao.toFixed(1)} ({lead.total_avaliacoes})
                </span>
              )}
            </SheetDescription>
          </div>
        </div>

        {/* Site com IA: ver o último gerado e/ou gerar um novo */}
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {siteId && (
            <Button variant="secondary" asChild>
              <Link href={`/painel/sites/${siteId}`}>
                <Globe /> Ver prévia gerada
              </Link>
            </Button>
          )}
          <BotaoGerarSite
            nomeComercio={lead.nome}
            leadId={lead.id}
            texto={siteId ? "Gerar outra prévia" : "Gerar prévia do site"}
            variant={siteId ? "outline" : "default"}
            className={siteId ? "" : "sm:col-span-2"}
          />
        </div>

        {/* Ações de contato */}
        <div className="mt-3 flex flex-wrap gap-2">
          {whatsapp && (
            <Button size="sm" asChild className="bg-success text-success-foreground hover:bg-success/90">
              <a href={linkWhatsapp(whatsapp, lead.nome, veioDoInstagram)} target="_blank" rel="noopener noreferrer">
                <MessageCircle /> WhatsApp
              </a>
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={() => setMensagensAbertas(true)}>
            <MessageSquareText /> Mensagens prontas
          </Button>
          {telefone.trim() && (
            <Button size="sm" variant="outline" asChild>
              <a href={`tel:${telefone.replace(/[^\d+]/g, "")}`}>
                <Phone /> Ligar
              </a>
            </Button>
          )}
          {lead.link_maps && (
            <Button size="sm" variant="outline" asChild>
              <a href={lead.link_maps} target="_blank" rel="noopener noreferrer">
                <MapPin /> Maps
              </a>
            </Button>
          )}
          {direct && (
            <Button size="sm" variant="outline" asChild>
              <a href={direct} target="_blank" rel="noopener noreferrer">
                <Send /> Direct
              </a>
            </Button>
          )}
          {lead.rede_social_url && (
            <Button size="sm" variant="outline" asChild>
              <a href={lead.rede_social_url} target="_blank" rel="noopener noreferrer">
                <ExternalLink /> {lead.rede_social_nome ?? "Rede social"}
              </a>
            </Button>
          )}
        </div>
      </SheetHeader>

      <div className="flex flex-col gap-6 p-4">
        {/* Etapa do funil */}
        <section>
          <Label>Etapa</Label>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {STATUS_DO_FUNIL.map((status) => (
              <button
                key={status.id}
                type="button"
                onClick={() => aoMudarStatus(lead.id, status.id)}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                  lead.status === status.id
                    ? "border-primary bg-primary/15 text-foreground"
                    : "text-muted-foreground hover:border-primary/50 hover:text-foreground",
                )}
              >
                <span className={cn("size-2 rounded-full", status.cor)} />
                {status.nome}
              </button>
            ))}
          </div>
        </section>

        {/* Informações do comércio */}
        {(lead.endereco || lead.horarios.length > 0) && (
          <section className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-4 text-sm">
            {lead.endereco && (
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                {lead.endereco}
              </p>
            )}
            {lead.horarios.length > 0 && (
              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <ul className="flex flex-col gap-0.5 text-muted-foreground">
                  {lead.horarios.map((linha) => (
                    <li key={linha} className="first-letter:uppercase">
                      {linha}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Campos editáveis */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="det-telefone">Telefone / WhatsApp</Label>
            <Input
              id="det-telefone"
              type="tel"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              maxLength={40}
              placeholder="(11) 99999-9999"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="det-retorno" className="flex items-center gap-1.5">
              <CalendarClock className="size-4" /> Retornar contato em
            </Label>
            <Input
              id="det-retorno"
              type="date"
              value={retorno}
              onChange={(e) => setRetorno(e.target.value)}
            />
            <div className="flex flex-wrap gap-1.5">
              {[
                { texto: "Amanhã", dias: 1 },
                { texto: "Em 3 dias", dias: 3 },
                { texto: "Em 1 semana", dias: 7 },
              ].map((atalho) => (
                <button
                  key={atalho.dias}
                  type="button"
                  onClick={() => retornarEm(atalho.dias)}
                  className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground hover:border-primary/50 hover:text-foreground"
                >
                  {atalho.texto}
                </button>
              ))}
              {retorno && (
                <button
                  type="button"
                  onClick={() => setRetorno("")}
                  className="rounded-full px-2.5 py-1 text-xs text-muted-foreground hover:text-destructive"
                >
                  Limpar
                </button>
              )}
            </div>
          </div>

          {/* Valor do negócio: "proposta" antes de fechar, "fechado" depois. */}
          <div
            className={cn(
              "flex flex-col gap-2 rounded-xl p-3",
                lead.status === "fechado" ? "bg-success/10 ring-1 ring-success/30" : "bg-muted/40",
              )}
            >
              <Label htmlFor="det-valor">
                {lead.status === "fechado" ? "💰 Valor fechado (quanto você cobrou)" : "Valor da proposta"}
              </Label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                  R$
                </span>
                <Input
                  id="det-valor"
                  inputMode="decimal"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  placeholder="0,00"
                  className="pl-10"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {lead.status === "fechado"
                  ? "Este valor entra no seu total \"Faturado\"."
                  : "Quanto você ofereceu. Entra no \"Faturado\" quando o cliente for para Fechado."}
              </p>
            </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="det-anotacoes">Anotações</Label>
            <Textarea
              id="det-anotacoes"
              value={anotacoes}
              onChange={(e) => setAnotacoes(e.target.value)}
              maxLength={5000}
              rows={5}
              placeholder="Ex.: falei com a Ana, pediu para mandar o site na sexta."
            />
          </div>

          <Button onClick={salvar} disabled={salvando}>
            {salvando ? <Loader2 className="animate-spin" /> : <Save />}
            Salvar alterações
          </Button>
        </section>

        <div className="flex items-center justify-between border-t pt-4 text-xs text-muted-foreground">
          <span>
            Salvo em {new Date(lead.criado_em).toLocaleDateString("pt-BR")}
            {lead.origem === "google" ? " · via Google Maps" : " · adicionado à mão"}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={excluir}
            disabled={excluindo}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 /> Excluir
          </Button>
        </div>
      </div>

      {/* Janela com as mensagens prontas, já com o nome deste comércio */}
      <Dialog open={mensagensAbertas} onOpenChange={setMensagensAbertas}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Mensagens prontas para {lead.nome}</DialogTitle>
            <DialogDescription>
              {whatsapp
                ? "\"Enviar no WhatsApp\" abre a conversa com este comércio com o texto já escrito."
                : "Este cliente não tem celular cadastrado: copie a mensagem ou escolha o contato no WhatsApp."}
            </DialogDescription>
          </DialogHeader>
          <ListaMensagens
            comercio={lead.nome}
            seuNome={seuNome}
            nicho={lead.categoria}
            whatsapp={whatsapp}
            compacta
            veioDoInstagram={veioDoInstagram}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
