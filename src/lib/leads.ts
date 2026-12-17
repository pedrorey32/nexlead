// Tipos e funções dos leads salvos (CRM). Pode ser usado no servidor e no navegador.

import { normalizarPerfil, type PerfilInstagram } from "./instagram";

// Etapas do funil, na ordem em que aparecem no quadro.
export const STATUS_DO_FUNIL = [
  { id: "novo", nome: "Novo", cor: "bg-sky-400", descricao: "Ainda não falou com ele" },
  { id: "contatado", nome: "Contatado", cor: "bg-primary", descricao: "Já mandou mensagem" },
  { id: "negociando", nome: "Negociando", cor: "bg-amber-400", descricao: "Está conversando" },
  { id: "fechado", nome: "Fechado", cor: "bg-success", descricao: "Negócio fechado 🎉" },
  { id: "perdido", nome: "Perdido", cor: "bg-muted-foreground", descricao: "Não quis agora" },
] as const;

export type StatusLead = (typeof STATUS_DO_FUNIL)[number]["id"];

export function ehStatusValido(valor: unknown): valor is StatusLead {
  return STATUS_DO_FUNIL.some((status) => status.id === valor);
}

// Um lead como vem do banco (tabela "leads").
export type LeadSalvo = {
  id: string;
  origem: "google" | "manual";
  place_id: string | null;
  nome: string;
  categoria: string | null;
  telefone: string | null;
  whatsapp: string | null;
  endereco: string | null;
  avaliacao: number | null;
  total_avaliacoes: number;
  horarios: string[];
  link_maps: string | null;
  rede_social_nome: string | null;
  rede_social_url: string | null;
  perfil_instagram: PerfilInstagram | null; // só para quem veio do print do Instagram
  status: StatusLead;
  anotacoes: string | null;
  retorno_em: string | null; // "2026-12-31"
  valor_fechado: number | null;
  criado_em: string;
  atualizado_em: string;
};

// Garante que números do banco cheguem como número (o Postgres às vezes
// devolve colunas "numeric" como texto) e listas nunca venham vazias/nulas.
export function normalizarLead(linha: Record<string, unknown>): LeadSalvo {
  const numero = (valor: unknown) =>
    valor === null || valor === undefined || valor === "" ? null : Number(valor);
  return {
    ...(linha as LeadSalvo),
    avaliacao: numero(linha.avaliacao),
    valor_fechado: numero(linha.valor_fechado),
    total_avaliacoes: Number(linha.total_avaliacoes ?? 0),
    horarios: Array.isArray(linha.horarios) ? (linha.horarios as string[]) : [],
    perfil_instagram: normalizarPerfil(linha.perfil_instagram),
  };
}

// Transforma um telefone digitado à mão no número do WhatsApp (só celular).
// Aceita "(11) 99999-9999", "11999999999", "+55 11 99999-9999"...
export function telefoneParaWhatsapp(telefone: string | null | undefined) {
  if (!telefone) return null;
  let digitos = telefone.replace(/\D/g, "");
  if (digitos.length === 11) digitos = `55${digitos}`; // faltou o +55
  const ehCelularBr =
    digitos.length === 13 && digitos.startsWith("55") && digitos[4] === "9";
  return ehCelularBr ? digitos : null;
}

// Data de hoje no formato "AAAA-MM-DD" (no fuso do navegador/servidor).
export function hojeIso() {
  const agora = new Date();
  const ajuste = agora.getTimezoneOffset() * 60_000;
  return new Date(agora.getTime() - ajuste).toISOString().slice(0, 10);
}

// Situação do retorno: atrasado, hoje ou futuro (null = sem retorno marcado).
export function situacaoDoRetorno(lead: Pick<LeadSalvo, "retorno_em" | "status">) {
  if (!lead.retorno_em || lead.status === "fechado" || lead.status === "perdido") {
    return null;
  }
  const hoje = hojeIso();
  if (lead.retorno_em < hoje) return "atrasado";
  if (lead.retorno_em === hoje) return "hoje";
  return "futuro";
}

// Converte o valor digitado em reais para número.
// "1.500,50" -> 1500.5 | "800" -> 800 | "" -> null | "abc" -> NaN (inválido)
export function converterValorEmReais(texto: string) {
  const limpo = texto.replace(/[R$\s]/g, "");
  if (!limpo) return null;
  return Number(limpo.replace(/\./g, "").replace(",", "."));
}

// 1500.5 -> "R$ 1.500,50"
export function formatarReais(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// "2026-12-31" -> "31/12"
export function formatarDataCurta(dataIso: string) {
  const [, mes, dia] = dataIso.split("-");
  return `${dia}/${mes}`;
}

// Mensagem que já vem escrita quando o usuário clica em "WhatsApp".
export function mensagemDeAbordagem(nome: string, veioDoInstagram = false) {
  if (veioDoInstagram) {
    return `Olá, tudo bem? Encontrei o perfil ${nome} no Instagram e gostei do trabalho. Posso te mostrar uma ideia de site que preparei para você?`;
  }
  return `Olá, tudo bem? Encontrei o ${nome} no Google Maps e vi que vocês ainda não têm um site. Posso te mostrar uma ideia de site que preparei para vocês?`;
}

export function linkWhatsapp(whatsapp: string, nome: string, veioDoInstagram = false) {
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(mensagemDeAbordagem(nome, veioDoInstagram))}`;
}

// Gera a planilha (CSV) dos leads, pronta para abrir no Excel/Google Planilhas.
export function gerarCsv(leads: LeadSalvo[]) {
  const colunas: [string, (lead: LeadSalvo) => string | number | null][] = [
    ["Nome", (l) => l.nome],
    ["Status", (l) => STATUS_DO_FUNIL.find((s) => s.id === l.status)?.nome ?? l.status],
    ["Categoria", (l) => l.categoria],
    ["Telefone", (l) => l.telefone],
    ["WhatsApp", (l) => l.whatsapp],
    ["Endereço", (l) => l.endereco],
    ["Avaliação", (l) => (l.avaliacao !== null ? String(l.avaliacao).replace(".", ",") : null)],
    ["Nº de avaliações", (l) => l.total_avaliacoes],
    ["Rede social", (l) => l.rede_social_url],
    ["Google Maps", (l) => l.link_maps],
    ["Retornar em", (l) => (l.retorno_em ? l.retorno_em.split("-").reverse().join("/") : null)],
    ["Valor fechado", (l) => (l.valor_fechado !== null ? String(l.valor_fechado).replace(".", ",") : null)],
    ["Anotações", (l) => l.anotacoes],
  ];

  // Coloca aspas e escapa aspas internas (padrão CSV).
  const celula = (valor: string | number | null) =>
    `"${String(valor ?? "").replace(/"/g, '""')}"`;

  const linhas = [
    colunas.map(([titulo]) => celula(titulo)).join(";"),
    ...leads.map((lead) => colunas.map(([, pegar]) => celula(pegar(lead))).join(";")),
  ];
  // "﻿" faz o Excel entender os acentos; ";" é o separador do Excel em pt-BR.
  return "﻿" + linhas.join("\r\n");
}
