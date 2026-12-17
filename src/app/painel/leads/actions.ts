"use server";

// Ações dos leads salvos. Rodam NO SERVIDOR (o navegador só chama).
// Segurança: toda ação confere login + assinatura ativa, e o RLS do banco
// garante que cada usuário só mexe nos próprios leads.
import { revalidatePath } from "next/cache";
import { temPlanoAtivo } from "@/config/planos";
import type { Lead } from "@/lib/google-places";
import { limparArroba, linkDoPerfil, normalizarPerfil } from "@/lib/instagram";
import {
  ehStatusValido,
  normalizarLead,
  telefoneParaWhatsapp,
  type LeadSalvo,
  type StatusLead,
} from "@/lib/leads";
import { criarClienteServidor } from "@/lib/supabase/server";

type Resposta<T = undefined> = { ok: true; dados?: T } | { ok: false; erro: string };

// Confere se quem chamou está logado e com assinatura ativa.
async function exigirAssinante() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { erro: "Faça login novamente." } as const;

  const { data: perfil } = await supabase
    .from("perfis")
    .select("plano")
    .eq("id", user.id)
    .maybeSingle();
  if (!temPlanoAtivo(perfil?.plano)) {
    return { erro: "Assine um plano para usar seus clientes." } as const;
  }
  return { supabase, user } as const;
}

// Limpa um texto: tira espaços das pontas, corta no tamanho máximo e
// transforma texto vazio em null.
function texto(valor: unknown, maximo: number) {
  if (typeof valor !== "string") return null;
  const limpo = valor.trim().slice(0, maximo);
  return limpo === "" ? null : limpo;
}

// Só aceita links http/https (evita links perigosos como "javascript:").
function link(valor: unknown) {
  const url = texto(valor, 500);
  return url && /^https?:\/\//i.test(url) ? url : null;
}

function atualizarTelas() {
  revalidatePath("/painel/leads");
  revalidatePath("/painel");
}

// Salva um lead que veio da busca do Google.
export async function salvarLeadDaBusca(lead: Lead): Promise<Resposta> {
  const sessao = await exigirAssinante();
  if ("erro" in sessao) return { ok: false, erro: sessao.erro! };

  const nome = texto(lead?.nome, 120);
  const placeId = texto(lead?.id, 300);
  if (!nome || !placeId) return { ok: false, erro: "Dados do cliente inválidos." };

  const { error } = await sessao.supabase.from("leads").insert({
    origem: "google",
    place_id: placeId,
    nome,
    categoria: texto(lead.categoria, 120),
    telefone: texto(lead.telefone, 40),
    whatsapp: texto(lead.whatsapp, 20),
    endereco: texto(lead.endereco, 300),
    avaliacao: typeof lead.avaliacao === "number" ? lead.avaliacao : null,
    total_avaliacoes: Number.isFinite(lead.totalAvaliacoes) ? lead.totalAvaliacoes : 0,
    horarios: Array.isArray(lead.horarios)
      ? lead.horarios.slice(0, 7).map((linha) => String(linha).slice(0, 120))
      : [],
    link_maps: link(lead.linkMaps),
    rede_social_nome: texto(lead.redeSocial?.nome, 60),
    rede_social_url: link(lead.redeSocial?.url),
  });

  // 23505 = já existe (o usuário já tinha salvo esse comércio). Tudo bem.
  if (error && error.code !== "23505") {
    console.error("[salvar lead]", error);
    return { ok: false, erro: "Não foi possível salvar o cliente." };
  }
  atualizarTelas();
  return { ok: true };
}

// Cria um lead digitado à mão (formulário "Adicionar lead").
export async function criarLeadManual(dados: {
  nome: string;
  telefone?: string;
  categoria?: string;
  endereco?: string;
  anotacoes?: string;
}): Promise<Resposta<LeadSalvo>> {
  const sessao = await exigirAssinante();
  if ("erro" in sessao) return { ok: false, erro: sessao.erro! };

  const nome = texto(dados?.nome, 120);
  if (!nome) return { ok: false, erro: "Digite o nome do comércio." };
  const telefone = texto(dados.telefone, 40);

  const { data, error } = await sessao.supabase
    .from("leads")
    .insert({
      origem: "manual",
      nome,
      telefone,
      whatsapp: telefoneParaWhatsapp(telefone),
      categoria: texto(dados.categoria, 120),
      endereco: texto(dados.endereco, 300),
      anotacoes: texto(dados.anotacoes, 5000),
    })
    .select("*")
    .single();

  if (error) {
    console.error("[criar lead]", error);
    return { ok: false, erro: "Não foi possível adicionar o cliente." };
  }
  atualizarTelas();
  return { ok: true, dados: normalizarLead(data) };
}

// Cria um lead com os dados lidos do print do Instagram (já conferidos pelo usuário).
export async function criarLeadDoInstagram(dados: {
  nome: string;
  profissao?: string;
  arroba?: string;
  telefone?: string;
  local?: string;
  servicos?: string[];
  bio?: string;
  cor?: string | null;
}): Promise<Resposta<LeadSalvo>> {
  const sessao = await exigirAssinante();
  if ("erro" in sessao) return { ok: false, erro: sessao.erro! };

  const nome = texto(dados?.nome, 120);
  if (!nome) return { ok: false, erro: "Digite o nome do cliente." };
  const arroba = limparArroba(dados.arroba);
  if (texto(dados.arroba, 100) && !arroba) {
    return { ok: false, erro: "O @ do Instagram está inválido. Confira no perfil." };
  }
  const telefone = texto(dados.telefone, 40);

  const { data, error } = await sessao.supabase
    .from("leads")
    .insert({
      origem: "manual",
      nome,
      telefone,
      whatsapp: telefoneParaWhatsapp(telefone),
      categoria: texto(dados.profissao, 120),
      endereco: texto(dados.local, 300),
      rede_social_nome: arroba ? "Instagram" : null,
      rede_social_url: arroba ? linkDoPerfil(arroba) : null,
      perfil_instagram: normalizarPerfil(dados),
    })
    .select("*")
    .single();

  if (error) {
    console.error("[criar lead do instagram]", error);
    return {
      ok: false,
      erro: "Não foi possível salvar o cliente. Confira se o SQL 0010_instagram.sql foi executado no Supabase.",
    };
  }
  atualizarTelas();
  return { ok: true, dados: normalizarLead(data) };
}

// Move o lead para outra coluna do funil.
export async function mudarStatus(id: string, status: StatusLead): Promise<Resposta> {
  const sessao = await exigirAssinante();
  if ("erro" in sessao) return { ok: false, erro: sessao.erro! };
  if (!ehStatusValido(status)) return { ok: false, erro: "Status inválido." };

  const { error } = await sessao.supabase.from("leads").update({ status }).eq("id", id);
  if (error) return { ok: false, erro: "Não foi possível mudar o status." };
  atualizarTelas();
  return { ok: true };
}

// Salva as alterações feitas no painel de detalhes do lead.
export async function atualizarLead(
  id: string,
  dados: {
    telefone?: string | null;
    anotacoes?: string | null;
    retorno_em?: string | null;
    valor_fechado?: number | null;
  },
): Promise<Resposta> {
  const sessao = await exigirAssinante();
  if ("erro" in sessao) return { ok: false, erro: sessao.erro! };

  const retorno = texto(dados.retorno_em, 10);
  if (retorno && !/^\d{4}-\d{2}-\d{2}$/.test(retorno)) {
    return { ok: false, erro: "Data de retorno inválida." };
  }
  const valor =
    typeof dados.valor_fechado === "number" && dados.valor_fechado >= 0
      ? Math.min(dados.valor_fechado, 99_999_999)
      : null;
  const telefone = texto(dados.telefone, 40);

  const { error } = await sessao.supabase
    .from("leads")
    .update({
      telefone,
      whatsapp: telefoneParaWhatsapp(telefone),
      anotacoes: texto(dados.anotacoes, 5000),
      retorno_em: retorno,
      valor_fechado: valor,
    })
    .eq("id", id);

  if (error) {
    console.error("[atualizar lead]", error);
    return { ok: false, erro: "Não foi possível salvar as alterações." };
  }
  atualizarTelas();
  return { ok: true };
}

// Salva SÓ o valor do negócio (usado na janela "Quanto você cobrou?").
export async function definirValorFechado(id: string, valor: number | null): Promise<Resposta> {
  const sessao = await exigirAssinante();
  if ("erro" in sessao) return { ok: false, erro: sessao.erro! };
  if (valor !== null && (!Number.isFinite(valor) || valor < 0 || valor > 99_999_999)) {
    return { ok: false, erro: "Valor inválido." };
  }

  const { error } = await sessao.supabase
    .from("leads")
    .update({ valor_fechado: valor })
    .eq("id", id);
  if (error) return { ok: false, erro: "Não foi possível salvar o valor." };
  atualizarTelas();
  return { ok: true };
}

// Apaga o lead.
export async function excluirLead(id: string): Promise<Resposta> {
  const sessao = await exigirAssinante();
  if ("erro" in sessao) return { ok: false, erro: sessao.erro! };

  const { error } = await sessao.supabase.from("leads").delete().eq("id", id);
  if (error) return { ok: false, erro: "Não foi possível excluir o cliente." };
  atualizarTelas();
  return { ok: true };
}
