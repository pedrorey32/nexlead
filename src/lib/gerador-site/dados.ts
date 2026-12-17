// Dados que o gerador de sites usa sobre o comércio, e informações por nicho
// (cores, serviços sugeridos e frase de destaque).
// Pode ser usado no servidor e no navegador (não tem nada secreto aqui).
import type { PerfilInstagram } from "@/lib/instagram";
import type { LeadSalvo } from "@/lib/leads";

export type DadosComercio = {
  nome: string;
  categoria: string | null;
  telefone: string | null;
  whatsapp: string | null; // só números, ex.: "5511999999999"
  endereco: string | null;
  avaliacao: number | null;
  totalAvaliacoes: number;
  horarios: string[]; // ex.: ["segunda-feira: 09:00–19:00", ...]
  linkMaps: string | null;
  redeSocialNome: string | null;
  redeSocialUrl: string | null;
  perfilInstagram?: PerfilInstagram | null; // lido do print do perfil
};

// Converte um lead salvo no formato que o gerador entende.
export function dadosDoLead(lead: LeadSalvo): DadosComercio {
  return {
    nome: lead.nome,
    categoria: lead.categoria,
    telefone: lead.telefone,
    whatsapp: lead.whatsapp,
    endereco: lead.endereco,
    avaliacao: lead.avaliacao,
    totalAvaliacoes: lead.total_avaliacoes,
    horarios: lead.horarios,
    linkMaps: lead.link_maps,
    redeSocialNome: lead.rede_social_nome,
    redeSocialUrl: lead.rede_social_url,
    perfilInstagram: lead.perfil_instagram,
  };
}

// Junta os dias seguidos com o mesmo horário, para a IA só copiar (quando ela
// resumia sozinha, às vezes errava). Ex.: ["segunda-feira: 09:00–19:00",
// "terça-feira: 09:00–19:00"] vira ["Segunda a terça: 09:00–19:00"].
export function agruparHorarios(horarios: string[]): string[] {
  const grupos: { primeiro: string; ultimo: string; horario: string }[] = [];
  for (const linha of horarios) {
    const corte = linha.indexOf(":");
    if (corte === -1) return horarios; // formato desconhecido: deixa como está
    const dia = linha.slice(0, corte).trim().replace("-feira", "");
    const horario = linha.slice(corte + 1).trim();
    const anterior = grupos.at(-1);
    if (anterior?.horario === horario) anterior.ultimo = dia;
    else grupos.push({ primeiro: dia, ultimo: dia, horario });
  }
  return grupos.map(({ primeiro, ultimo, horario }) => {
    const dias = primeiro === ultimo ? primeiro : `${primeiro} a ${ultimo}`;
    return `${dias.charAt(0).toUpperCase()}${dias.slice(1)}: ${horario}`;
  });
}

export type InfoNicho = {
  emoji: string;
  corPrincipal: string; // cor da marca do site
  corEscura: string; // fundo do topo
  frase: string; // frase de destaque do topo
  servicos: { nome: string; descricao: string }[];
};

// A primeira regra cujas palavras aparecerem na categoria é usada.
const NICHOS: { palavras: string[]; info: InfoNicho }[] = [
  {
    palavras: ["advog", "advoc", "juríd", "jurid"],
    info: {
      emoji: "⚖️",
      corPrincipal: "#a8874f",
      corEscura: "#12161f",
      frase: "Orientação jurídica clara, do começo ao fim.",
      servicos: [
        { nome: "Consultoria jurídica", descricao: "Orientação para entender o seu caso." },
        { nome: "Análise de documentos", descricao: "Leitura cuidadosa de contratos e papéis." },
        { nome: "Acompanhamento de processos", descricao: "Informações sobre cada etapa." },
        { nome: "Atendimento com hora marcada", descricao: "Presencial ou à distância." },
      ],
    },
  },
  {
    palavras: ["personal", "treinador"],
    info: {
      emoji: "🏋️",
      corPrincipal: "#e8622c",
      corEscura: "#14100e",
      frase: "Treino pensado para a sua rotina.",
      servicos: [
        { nome: "Treino individual", descricao: "Acompanhamento de perto em cada exercício." },
        { nome: "Plano de treino", descricao: "Montado para o seu objetivo e o seu nível." },
        { nome: "Avaliação física", descricao: "Ponto de partida para acompanhar a evolução." },
        { nome: "Aula de apresentação", descricao: "Converse e tire suas dúvidas antes." },
      ],
    },
  },
  {
    palavras: ["nail", "unha", "manicure", "pedicure"],
    info: {
      emoji: "💅",
      corPrincipal: "#c9587f",
      corEscura: "#1f0f17",
      frase: "Unhas bem cuidadas, do seu jeito.",
      servicos: [
        { nome: "Manicure e pedicure", descricao: "Cuidado completo para mãos e pés." },
        { nome: "Alongamento", descricao: "Comprimento e formato que combinam com você." },
        { nome: "Esmaltação em gel", descricao: "Brilho e acabamento por mais tempo." },
        { nome: "Nail art", descricao: "Desenhos e detalhes personalizados." },
      ],
    },
  },
  {
    palavras: ["barbear"],
    info: {
      emoji: "💈",
      corPrincipal: "#c8a165",
      corEscura: "#17130f",
      frase: "Corte, barba e estilo com quem entende do assunto.",
      servicos: [
        { nome: "Corte masculino", descricao: "Do clássico ao moderno, do jeito que você gosta." },
        { nome: "Barba", descricao: "Modelagem, toalha quente e acabamento na navalha." },
        { nome: "Corte + barba", descricao: "O combo completo para sair renovado." },
        { nome: "Sobrancelha", descricao: "Acabamento rápido e natural." },
      ],
    },
  },
  {
    palavras: ["salão", "salao", "cabele", "beleza", "estética", "estetica", "manicure", "unha", "sobrancelha"],
    info: {
      emoji: "💅",
      corPrincipal: "#d9467a",
      corEscura: "#1f0f17",
      frase: "Seu momento de cuidado e beleza, com carinho e qualidade.",
      servicos: [
        { nome: "Cabelo", descricao: "Corte, escova, coloração e tratamentos." },
        { nome: "Unhas", descricao: "Manicure, pedicure e alongamento." },
        { nome: "Sobrancelhas", descricao: "Design e acabamento para realçar o olhar." },
        { nome: "Estética", descricao: "Cuidados para a pele e bem-estar." },
      ],
    },
  },
  {
    palavras: ["padaria", "confeitaria", "doceria", "bolo"],
    info: {
      emoji: "🥖",
      corPrincipal: "#d97a2b",
      corEscura: "#1d130b",
      frase: "Pão quentinho, doces caseiros e aquele cafezinho especial.",
      servicos: [
        { nome: "Pães fresquinhos", descricao: "Fornadas ao longo do dia." },
        { nome: "Bolos e doces", descricao: "Receitas caseiras, também por encomenda." },
        { nome: "Lanches e salgados", descricao: "Para o café da manhã ou da tarde." },
        { nome: "Encomendas", descricao: "Festas, aniversários e eventos." },
      ],
    },
  },
  {
    palavras: ["restaurante", "lanchonete", "pizzaria", "hamburg", "açaí", "acai", "marmita", "bar", "comida"],
    info: {
      emoji: "🍽️",
      corPrincipal: "#e0533d",
      corEscura: "#1d0f0c",
      frase: "Comida boa, feita com carinho, do jeito que você merece.",
      servicos: [
        { nome: "Cardápio do dia", descricao: "Pratos preparados na hora." },
        { nome: "Delivery", descricao: "Peça pelo WhatsApp e receba em casa." },
        { nome: "Retirada", descricao: "Peça antes e retire sem esperar." },
        { nome: "Encomendas", descricao: "Para eventos e reuniões." },
      ],
    },
  },
  {
    palavras: ["oficina", "mecânic", "mecanic", "auto", "funilaria", "borracharia", "lava"],
    info: {
      emoji: "🔧",
      corPrincipal: "#f2a93b",
      corEscura: "#111418",
      frase: "Seu carro em boas mãos, com honestidade e agilidade.",
      servicos: [
        { nome: "Revisão completa", descricao: "Check-up para rodar com segurança." },
        { nome: "Troca de óleo", descricao: "Rápida, com produtos de qualidade." },
        { nome: "Freios e suspensão", descricao: "Diagnóstico e reparo." },
        { nome: "Orçamento sem compromisso", descricao: "Fale com a gente pelo WhatsApp." },
      ],
    },
  },
  {
    palavras: ["clínica", "clinica", "dentist", "odonto", "consultório", "consultorio", "fisioterap", "psicólog", "psicolog", "médic", "medic", "nutri", "saúde", "saude"],
    info: {
      emoji: "🩺",
      corPrincipal: "#1f9e8f",
      corEscura: "#0b1a19",
      frase: "Cuidado de verdade, com atenção e acolhimento.",
      servicos: [
        { nome: "Consultas", descricao: "Atendimento atencioso e personalizado." },
        { nome: "Avaliação inicial", descricao: "Entenda suas necessidades com calma." },
        { nome: "Acompanhamento", descricao: "Cuidado contínuo para o seu bem-estar." },
        { nome: "Agendamento fácil", descricao: "Marque seu horário pelo WhatsApp." },
      ],
    },
  },
  {
    palavras: ["academia", "pilates", "crossfit", "yoga", "luta", "dança", "danca", "fitness"],
    info: {
      emoji: "💪",
      corPrincipal: "#e5484d",
      corEscura: "#130d0e",
      frase: "Treine com quem quer ver você chegar mais longe.",
      servicos: [
        { nome: "Musculação", descricao: "Equipamentos e orientação para o seu treino." },
        { nome: "Aulas em grupo", descricao: "Energia lá em cima com a turma." },
        { nome: "Aula experimental", descricao: "Venha conhecer sem compromisso." },
        { nome: "Planos flexíveis", descricao: "Escolha o que cabe na sua rotina." },
      ],
    },
  },
  {
    palavras: ["pet", "veterin", "banho e tosa"],
    info: {
      emoji: "🐾",
      corPrincipal: "#7c5cd6",
      corEscura: "#130f1d",
      frase: "Carinho e cuidado para quem é da família.",
      servicos: [
        { nome: "Banho e tosa", descricao: "Seu pet limpinho e cheiroso." },
        { nome: "Consultas", descricao: "Cuidado veterinário com atenção." },
        { nome: "Produtos", descricao: "Rações, petiscos e acessórios." },
        { nome: "Agendamento", descricao: "Marque o horário pelo WhatsApp." },
      ],
    },
  },
];

const NICHO_PADRAO: InfoNicho = {
  emoji: "⭐",
  corPrincipal: "#3b82f6",
  corEscura: "#0d1424",
  frase: "Atendimento de qualidade, perto de você.",
  servicos: [
    { nome: "Atendimento personalizado", descricao: "Cada cliente recebe atenção especial." },
    { nome: "Qualidade garantida", descricao: "Compromisso com o seu resultado." },
    { nome: "Preço justo", descricao: "Peça seu orçamento sem compromisso." },
    { nome: "Fale com a gente", descricao: "Atendimento rápido pelo WhatsApp." },
  ],
};

export function infoDoNicho(categoria: string | null | undefined): InfoNicho {
  const texto = (categoria ?? "").toLowerCase();
  if (!texto) return NICHO_PADRAO;
  return NICHOS.find((n) => n.palavras.some((p) => texto.includes(p)))?.info ?? NICHO_PADRAO;
}
