// Planos do NexLead: preços e créditos.
// O NexLead NÃO tem plano grátis: só usa quem assina um destes planos.
// ⚠️ VALORES PROVISÓRIOS — ajuste aqui quando decidir os preços finais.
// Na Fase 5 (pagamentos) estes valores também serão usados para recarregar
// os créditos de cada plano.

// Planos guardados no banco (coluna perfis.plano).
// "inativo" = criou a conta, mas ainda não assinou.
export type IdPlano = "inativo" | "mensal" | "vitalicio";

// Diz se o usuário pode usar o NexLead (tem plano ativo).
export function temPlanoAtivo(plano: string | null | undefined) {
  return plano === "mensal" || plano === "vitalicio";
}

export const NOMES_DOS_PLANOS: Record<IdPlano, string> = {
  inativo: "Sem assinatura",
  mensal: "Mensal",
  vitalicio: "Vitalício",
};

export type Plano = {
  id: "mensal" | "vitalicio";
  nome: string;
  preco: string; // texto exibido, ex.: "R$ 97"
  periodo: string; // ex.: "/mês", "pagamento único"
  descricao: string;
  creditosBuscaPorMes: number; // 1 crédito = 1 página com até 20 comércios
  creditosSitePorMes: number; // 1 crédito = 1 prévia de site gerada com IA
  destaque?: boolean; // mostra o selo "Mais popular"
  recursos: string[];
};

export const PLANOS: Plano[] = [
  {
    id: "mensal",
    nome: "Mensal",
    preco: "R$ 97",
    periodo: "/mês",
    descricao: "Para quem quer fechar clientes todo mês.",
    creditosBuscaPorMes: 150,
    creditosSitePorMes: 20,
    destaque: true,
    recursos: [
      "150 buscas por mês (até 3.000 comércios)",
      "20 prévias de site com IA por mês",
      "Telefone, WhatsApp, endereço e horários",
      "Lista de clientes com status e anotações",
      "Link de demonstração para o cliente",
      "Cancele quando quiser",
    ],
  },
  {
    id: "vitalicio",
    nome: "Vitalício",
    preco: "R$ 497",
    periodo: "pagamento único",
    descricao: "Pague uma vez e use para sempre.",
    creditosBuscaPorMes: 50,
    creditosSitePorMes: 5,
    recursos: [
      "50 buscas por mês, para sempre",
      "5 prévias de site com IA por mês",
      "Todos os recursos do plano Mensal",
      "Sem mensalidade",
    ],
  },
];
