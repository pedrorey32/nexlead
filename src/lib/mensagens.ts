// Biblioteca de mensagens prontas para abordar comércios.
// Pode ser usada no servidor e no navegador (não tem nada secreto aqui).
//
// Nos textos, as palavras entre chaves são trocadas automaticamente:
//   {comercio}  -> nome do comércio (ex.: "Barbearia do Zé")
//   {seu_nome}  -> nome de quem está vendendo o site
//   {beneficio} -> o que o site faz por aquele tipo de negócio (depende do nicho)
//   {link_site} -> link do site gerado (quando houver)

// Etapas da conversa, na ordem em que costumam acontecer.
export const ETAPAS_DA_CONVERSA = [
  { id: "primeiro-contato", nome: "Primeiro contato", emoji: "👋" },
  { id: "retorno", nome: "Retorno (sem resposta)", emoji: "🔁" },
  { id: "objecoes", nome: "Respostas para objeções", emoji: "🛡️" },
  { id: "fechamento", nome: "Fechamento e pós-venda", emoji: "🤝" },
] as const;

export type EtapaConversa = (typeof ETAPAS_DA_CONVERSA)[number]["id"];

export type ModeloMensagem = {
  id: string;
  etapa: EtapaConversa;
  titulo: string;
  quandoUsar: string; // dica curta para o iniciante
  texto: string;
};

export const MODELOS_DE_MENSAGEM: ModeloMensagem[] = [
  // ---------- Primeiro contato ----------
  {
    id: "direta",
    etapa: "primeiro-contato",
    titulo: "Direta e simpática",
    quandoUsar: "A mais segura para começar. Curta, educada e sem pressão.",
    texto:
      "Oi, tudo bem? Meu nome é {seu_nome}. Encontrei {comercio} no Google Maps e vi que vocês ainda não têm um site.\n\nEu crio sites para negócios da região e tive uma ideia para vocês: um site simples para {beneficio}.\n\nPosso te mandar para dar uma olhada? Sem compromisso 🙂",
  },
  {
    id: "site-pronto",
    etapa: "primeiro-contato",
    titulo: "Já fiz um modelo para você",
    quandoUsar: "Use quando já tiver gerado um site de exemplo. Desperta curiosidade.",
    texto:
      "Oi! Meu nome é {seu_nome}. Montei um modelo de site para {comercio} e ficou muito bonito 😄\n\nPosso te mandar o link para você ver como ficou? Se não gostar, sem problema nenhum!",
  },
  {
    id: "link-site",
    etapa: "primeiro-contato",
    titulo: "Enviando a prévia do site (com link)",
    quandoUsar:
      "A mais forte! Gere a prévia, crie o link em \"Sites gerados\" e envie. Mostrar como fica convence muito mais do que explicar.",
    texto:
      "Oi, tudo bem? Meu nome é {seu_nome}. Vi que {comercio} ainda não tem site e montei um modelo especialmente para vocês 😄\n\nDá uma olhada em como ficou:\n👉 {link_site}\n\nSe gostar, deixo tudo no ar com o nome de vocês. Posso te explicar como funciona?",
  },
  {
    id: "elogio",
    etapa: "primeiro-contato",
    titulo: "Começando com um elogio",
    quandoUsar: "Ótima para comércios com nota alta e muitas avaliações no Google.",
    texto:
      "Oi, tudo bem? Vi que {comercio} é muito bem avaliado no Google, parabéns pelo trabalho! 👏\n\nNotei que quem procura vocês na internet só encontra o Maps. Com um site, dá para {beneficio}, e isso passa ainda mais confiança para quem ainda não conhece vocês.\n\nMeu nome é {seu_nome}, trabalho com isso. Quer que eu te mostre uma ideia?",
  },

  // ---------- Retorno ----------
  {
    id: "retorno-1",
    etapa: "retorno",
    titulo: "Lembrete gentil",
    quandoUsar: "2 ou 3 dias depois do primeiro contato, se não responderem.",
    texto:
      "Oi, tudo bem? Passando só para saber se você conseguiu ver minha mensagem sobre o site de {comercio}.\n\nSe preferir, te mando um print rapidinho de como ficaria 🙂",
  },
  {
    id: "retorno-2",
    etapa: "retorno",
    titulo: "Última tentativa",
    quandoUsar: "Cerca de 1 semana depois, se ainda não houver resposta. Fecha a porta com educação.",
    texto:
      "Oi! Prometo que é a última mensagem 😅\n\nSó queria avisar que a ideia de site para {comercio} continua guardada aqui. Se um dia quiser {beneficio}, é só me chamar.\n\nUm abraço e sucesso!",
  },

  // ---------- Objeções ----------
  {
    id: "obj-instagram",
    etapa: "objecoes",
    titulo: "\"Já tenho Instagram\"",
    quandoUsar: "A objeção mais comum. Mostre que um não substitui o outro.",
    texto:
      "Entendo! O Instagram é ótimo para mostrar o dia a dia.\n\nMas quando alguém pesquisa no Google por um serviço como o de vocês, quem tem site passa mais confiança. E o site funciona 24h, com endereço, horários e botão de WhatsApp num lugar só.\n\nUm ajuda o outro: o site também leva gente nova para o seu Instagram 😉",
  },
  {
    id: "obj-caro",
    etapa: "objecoes",
    titulo: "\"Está caro\" / \"Não tenho dinheiro agora\"",
    quandoUsar: "Mostre que o site se paga e ofereça uma forma mais fácil de pagar.",
    texto:
      "Super entendo! Por isso posso facilitar: dá para parcelar, ou começamos com uma versão mais simples e você melhora depois.\n\nPensa assim: se o site trouxer 1 ou 2 clientes novos por mês, ele já se paga.\n\nQuer que eu te mostre uma opção que caiba no seu bolso?",
  },
  {
    id: "obj-pensar",
    etapa: "objecoes",
    titulo: "\"Vou pensar\"",
    quandoUsar: "Ajude a pessoa a decidir vendo, não imaginando.",
    texto:
      "Claro, fica à vontade!\n\nPara te ajudar a decidir: posso te mandar o site já montado com o nome de {comercio}? Assim você vê exatamente como fica.\n\nPosso te chamar de novo daqui a uns dias?",
  },
  {
    id: "obj-clientes",
    etapa: "objecoes",
    titulo: "\"Não preciso, já tenho clientes\"",
    quandoUsar: "Mostre que o site protege o movimento contra a concorrência.",
    texto:
      "Que bom que o movimento está bom! 👏\n\nO site serve justamente para manter isso: hoje, quem ainda não conhece vocês pesquisa no Google antes de sair de casa. Sem site, essa pessoa acaba indo no concorrente que aparece primeiro.\n\nCom um site, dá para {beneficio}. Posso te mostrar como ficaria?",
  },

  // ---------- Fechamento ----------
  {
    id: "proposta",
    etapa: "fechamento",
    titulo: "Enviar a proposta",
    quandoUsar: "Quando a pessoa disser que tem interesse. Preencha o valor e o prazo antes de enviar.",
    texto:
      "Combinado! Fica assim:\n\n✅ Site de uma página para {comercio}\n✅ Serviços, fotos, horários e endereço\n✅ Botão para chamar no WhatsApp\n✅ Funciona no celular e no computador\n\n💰 Valor: R$ ____ (dá para parcelar)\n⏱️ Prazo: até ____ dias depois que você me mandar as fotos\n\nPosso seguir?",
  },
  {
    id: "indicacao",
    etapa: "fechamento",
    titulo: "Entrega e pedido de indicação",
    quandoUsar: "Depois de entregar o site. Indicação é o jeito mais fácil de vender o próximo!",
    texto:
      "Oi! O site de {comercio} já está no ar 🎉 Muito obrigado pela confiança!\n\nSe você gostou, conhece mais algum comerciante que também precisa de site? Sua indicação me ajuda muito 🙏",
  },
];

// O que o site faz por cada tipo de negócio. A primeira regra cujas
// palavras aparecerem no nicho/categoria é usada.
const BENEFICIOS_POR_NICHO: { palavras: string[]; beneficio: string }[] = [
  {
    palavras: ["barbear", "salão", "salao", "cabele", "estética", "estetica", "manicure", "sobrancelha", "beleza"],
    beneficio: "seus clientes verem seus trabalhos e agendarem horário pelo celular",
  },
  {
    palavras: ["restaurante", "lanchonete", "pizzaria", "hamburg", "padaria", "confeitaria", "doceria", "açaí", "acai", "marmita", "bar"],
    beneficio: "os clientes verem o cardápio e fazerem pedidos pelo WhatsApp",
  },
  {
    palavras: ["oficina", "mecânic", "mecanic", "auto", "funilaria", "borracharia", "lava"],
    beneficio: "quem está com o carro com problema achar vocês e pedir orçamento na hora",
  },
  {
    palavras: ["clínica", "clinica", "dentist", "odonto", "consultório", "consultorio", "fisioterap", "psicólog", "psicolog", "médic", "medic", "nutri"],
    beneficio: "novos pacientes conhecerem os serviços e marcarem consulta",
  },
  {
    palavras: ["academia", "pilates", "crossfit", "yoga", "luta", "dança", "danca"],
    beneficio: "novos alunos conhecerem os planos e horários e marcarem uma aula experimental",
  },
  {
    palavras: ["pet", "veterin", "banho e tosa"],
    beneficio: "os donos de pets verem os serviços e agendarem banho, tosa ou consulta",
  },
  {
    palavras: ["advoga", "contab", "imobili", "corretor"],
    beneficio: "passar mais credibilidade e receber contatos de novos clientes",
  },
];

const BENEFICIO_PADRAO = "mais clientes encontrarem vocês no Google e chamarem no WhatsApp";

export function beneficioDoNicho(nicho: string | null | undefined) {
  const texto = (nicho ?? "").toLowerCase();
  if (!texto) return BENEFICIO_PADRAO;
  const regra = BENEFICIOS_POR_NICHO.find((r) => r.palavras.some((p) => texto.includes(p)));
  return regra?.beneficio ?? BENEFICIO_PADRAO;
}

// Troca {comercio}, {seu_nome}, {beneficio} e {link_site} pelos valores de verdade.
export function preencherMensagem(
  texto: string,
  dados: {
    comercio: string;
    seuNome: string;
    nicho?: string | null;
    linkSite?: string | null;
    veioDoInstagram?: boolean; // troca "no Google Maps" por "no Instagram"
  },
) {
  return (dados.veioDoInstagram ? texto.replaceAll("no Google Maps", "no Instagram") : texto)
    .replaceAll("{comercio}", dados.comercio.trim() || "o seu comércio")
    .replaceAll("{seu_nome}", dados.seuNome.trim() || "(seu nome)")
    .replaceAll("{beneficio}", beneficioDoNicho(dados.nicho))
    .replaceAll("{link_site}", dados.linkSite || "(gere o site e cole o link aqui)");
}

// Modelo usado na tela do site gerado para enviar o link ao comércio.
export const MODELO_ENVIAR_LINK = MODELOS_DE_MENSAGEM.find((m) => m.id === "link-site")!;

// Link que abre o WhatsApp com o texto já escrito.
// Com número: abre a conversa com o comércio. Sem número: o WhatsApp
// pede para escolher o contato.
export function linkWhatsappComTexto(texto: string, whatsapp?: string | null) {
  const numero = whatsapp ? whatsapp.replace(/\D/g, "") : "";
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
