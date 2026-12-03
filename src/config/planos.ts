// Planos do NexLead: preços e créditos.
// ⚠️ VALORES PROVISÓRIOS — ajuste aqui quando decidir os preços finais.
// Na Fase 5 (pagamentos) estes valores também serão usados para recarregar
// os créditos de cada plano.

export type Plano = {
  id: "gratis" | "mensal" | "vitalicio";
  nome: string;
  preco: string; // texto exibido, ex.: "R$ 97"
  periodo: string; // ex.: "/mês", "pagamento único"
  descricao: string;
  creditosBuscaPorMes: number; // 1 crédito = 1 página com até 20 comércios
  creditosSitePorMes: number; // 1 crédito = 1 site gerado com IA
  destaque?: boolean; // mostra o selo "Mais popular"
  recursos: string[];
};

export const PLANOS: Plano[] = [
  {
    id: "gratis",
    nome: "Grátis",
    preco: "R$ 0",
    periodo: "para sempre",
    descricao: "Para conhecer a ferramenta.",
    creditosBuscaPorMes: 5,
    creditosSitePorMes: 2,
    recursos: [
      "5 buscas de leads",
      "2 sites gerados com IA",
      "Telefone, endereço e horários",
      "Mensagem pronta para WhatsApp",
    ],
  },
  {
    id: "mensal",
    nome: "Mensal",
    preco: "R$ 97",
    periodo: "/mês",
    descricao: "Para quem quer fechar clientes todo mês.",
    creditosBuscaPorMes: 200,
    creditosSitePorMes: 30,
    destaque: true,
    recursos: [
      "200 buscas por mês",
      "30 sites gerados com IA por mês",
      "Lista de leads com status e anotações",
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
    creditosBuscaPorMes: 100,
    creditosSitePorMes: 15,
    recursos: [
      "100 buscas por mês, para sempre",
      "15 sites gerados com IA por mês",
      "Tudo do plano Mensal",
      "Sem mensalidade",
    ],
  },
];
