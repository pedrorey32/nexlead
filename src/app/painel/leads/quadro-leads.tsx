"use client";

// Quadro (Kanban) dos leads salvos.
// - Arraste um cartão para outra coluna para mudar a etapa (no computador).
// - Clique num cartão para abrir os detalhes (no celular, mude a etapa por lá).
// As mudanças aparecem na hora e são salvas no servidor em seguida; se der
// erro, a tela volta ao estado anterior.
import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  Download,
  Search,
  Trophy,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  gerarCsv,
  hojeIso,
  situacaoDoRetorno,
  STATUS_DO_FUNIL,
  type LeadSalvo,
  type StatusLead,
} from "@/lib/leads";
import { cn } from "@/lib/utils";
import { mudarStatus } from "./actions";
import { CartaoKanban } from "./cartao-kanban";
import { ClienteInstagram } from "./cliente-instagram";
import { DetalhesLead } from "./detalhes-lead";
import { JanelaValorFechado } from "./janela-valor-fechado";
import { NovoLead } from "./novo-lead";

export function QuadroLeads({
  leadsIniciais,
  seuNome,
  sitePorLead,
}: {
  leadsIniciais: LeadSalvo[];
  seuNome: string; // primeiro nome do usuário, para as mensagens prontas
  sitePorLead: Record<string, string>; // id do lead -> id do último site gerado
}) {
  const [leads, setLeads] = useState(leadsIniciais);
  const [pesquisa, setPesquisa] = useState("");
  const [idAberto, setIdAberto] = useState<string | null>(null);
  const [colunaAlvo, setColunaAlvo] = useState<StatusLead | null>(null);

  // Lead que está com a janela "Quanto você cobrou?" aberta.
  const [idValor, setIdValor] = useState<string | null>(null);

  const leadAberto = leads.find((lead) => lead.id === idAberto) ?? null;
  const leadDoValor = leads.find((lead) => lead.id === idValor) ?? null;

  // Filtra pela pesquisa (nome, nicho, telefone ou endereço).
  const leadsFiltrados = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();
    if (!termo) return leads;
    return leads.filter((lead) =>
      [lead.nome, lead.categoria, lead.telefone, lead.endereco]
        .filter(Boolean)
        .some((campo) => campo!.toLowerCase().includes(termo)),
    );
  }, [leads, pesquisa]);

  // Números do resumo no topo.
  const resumo = useMemo(() => {
    const fechados = leads.filter((lead) => lead.status === "fechado");
    return {
      total: leads.length,
      retornos: leads.filter((lead) => {
        const situacao = situacaoDoRetorno(lead);
        return situacao === "hoje" || situacao === "atrasado";
      }).length,
      fechados: fechados.length,
      faturado: fechados.reduce((soma, lead) => soma + (lead.valor_fechado ?? 0), 0),
    };
  }, [leads]);

  // Muda a etapa de um lead (na tela na hora; depois no servidor).
  async function mover(id: string, novoStatus: StatusLead) {
    const anterior = leads.find((lead) => lead.id === id);
    if (!anterior || anterior.status === novoStatus) return;

    setLeads((lista) =>
      lista.map((lead) => (lead.id === id ? { ...lead, status: novoStatus } : lead)),
    );
    const resposta = await mudarStatus(id, novoStatus);
    if (!resposta.ok) {
      setLeads((lista) => lista.map((lead) => (lead.id === id ? anterior : lead)));
      toast.error(resposta.erro);
      return;
    }
    // Fechou negócio: pergunta na hora quanto o usuário cobrou.
    if (novoStatus === "fechado") setIdValor(id);
  }

  // Atualiza o valor do lead na tela depois que a janela salvou.
  function aplicarValor(id: string, valor: number) {
    setLeads((lista) =>
      lista.map((lead) => (lead.id === id ? { ...lead, valor_fechado: valor } : lead)),
    );
  }

  // Baixa a planilha (CSV) com os leads que estão aparecendo.
  function exportar() {
    const csv = gerarCsv(leadsFiltrados);
    const arquivo = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(arquivo);
    const link = document.createElement("a");
    link.href = url;
    link.download = `clientes-nexlead-${hojeIso()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`${leadsFiltrados.length} clientes exportados.`);
  }

  return (
    <>
      {/* ---------- Título e ações ---------- */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Meus clientes</h1>
          <p className="mt-1 text-muted-foreground">
            Acompanhe cada comércio até ele virar seu cliente.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportar} disabled={leadsFiltrados.length === 0}>
            <Download /> Exportar planilha
          </Button>
          {/* Depois de salvar, já abre os detalhes, onde fica "Gerar prévia do site" */}
          <ClienteInstagram
            aoCriar={(lead) => {
              setLeads((lista) => [lead, ...lista]);
              setIdAberto(lead.id);
            }}
          />
          <NovoLead aoCriar={(lead) => setLeads((lista) => [lead, ...lista])} />
        </div>
      </div>

      {/* ---------- Resumo ---------- */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { titulo: "Clientes salvos", valor: resumo.total, icone: Users, cor: "text-primary bg-primary/15" },
          {
            titulo: "Retornos pendentes",
            valor: resumo.retornos,
            icone: CalendarClock,
            cor: "text-amber-400 bg-amber-500/15",
          },
          { titulo: "Clientes fechados", valor: resumo.fechados, icone: Trophy, cor: "text-success bg-success/15" },
          {
            titulo: "Faturado",
            valor: resumo.faturado.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
            icone: Wallet,
            cor: "text-success bg-success/15",
          },
        ].map((item) => (
          <div key={item.titulo} className="flex items-center gap-3 rounded-xl border bg-card p-4">
            <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", item.cor)}>
              <item.icone className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs text-muted-foreground">{item.titulo}</p>
              <p className="truncate text-xl font-extrabold">{item.valor}</p>
            </div>
          </div>
        ))}
      </div>

      {leads.length === 0 ? (
        /* ---------- Nenhum lead ainda ---------- */
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <Users className="size-7" />
          </span>
          <h2 className="mt-4 text-lg font-bold">Você ainda não salvou nenhum cliente</h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Busque comércios sem site e clique em <strong>Salvar</strong>, ou envie o
            print de um perfil em <strong>Adicionar pelo Instagram</strong>.
          </p>
          <Button asChild className="mt-5">
            <Link href="/painel/buscar">
              <Search /> Buscar clientes
            </Link>
          </Button>
        </div>
      ) : (
        <>
          {/* ---------- Pesquisa ---------- */}
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
              placeholder="Pesquisar por nome, nicho, telefone..."
              className="pl-9"
            />
          </div>

          {/* ---------- Colunas ---------- */}
          <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
            <div className="grid min-w-[72rem] grid-cols-5 gap-4">
              {STATUS_DO_FUNIL.map((status) => {
                const daColuna = leadsFiltrados.filter((lead) => lead.status === status.id);
                return (
                  <section
                    key={status.id}
                    onDragOver={(evento) => {
                      evento.preventDefault();
                      setColunaAlvo(status.id);
                    }}
                    onDragLeave={() => setColunaAlvo(null)}
                    onDrop={(evento) => {
                      evento.preventDefault();
                      setColunaAlvo(null);
                      const id = evento.dataTransfer.getData("text/plain");
                      if (id) mover(id, status.id);
                    }}
                    className={cn(
                      "flex min-h-[24rem] flex-col rounded-2xl border bg-muted/30 p-3 transition-colors",
                      colunaAlvo === status.id && "border-primary bg-primary/10",
                    )}
                  >
                    <header className="mb-3 flex items-center justify-between px-1">
                      <div className="flex items-center gap-2">
                        <span className={cn("size-2.5 rounded-full", status.cor)} />
                        <h2 className="text-sm font-bold">{status.nome}</h2>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                          {daColuna.length}
                        </span>
                      </div>
                    </header>

                    <div className="flex flex-1 flex-col gap-2">
                      {daColuna.map((lead) => (
                        <CartaoKanban
                          key={lead.id}
                          lead={lead}
                          aoAbrir={() => setIdAberto(lead.id)}
                          aoInformarValor={() => setIdValor(lead.id)}
                          aoComecarArrastar={(evento) => {
                            evento.dataTransfer.setData("text/plain", lead.id);
                            evento.dataTransfer.effectAllowed = "move";
                          }}
                        />
                      ))}
                      {daColuna.length === 0 && (
                        <p className="rounded-xl border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">
                          {status.descricao}
                        </p>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* ---------- Painel de detalhes ---------- */}
      <DetalhesLead
        lead={leadAberto}
        seuNome={seuNome}
        siteId={leadAberto ? sitePorLead[leadAberto.id] : undefined}
        aoFechar={() => setIdAberto(null)}
        aoMudarStatus={mover}
        aoAtualizar={(atualizado) =>
          setLeads((lista) => lista.map((lead) => (lead.id === atualizado.id ? atualizado : lead)))
        }
        aoExcluir={(id) => {
          setLeads((lista) => lista.filter((lead) => lead.id !== id));
          setIdAberto(null);
        }}
      />

      {/* ---------- Janela "Quanto você cobrou?" ---------- */}
      <JanelaValorFechado
        lead={leadDoValor}
        aoFechar={() => setIdValor(null)}
        aoSalvar={aplicarValor}
      />
    </>
  );
}
