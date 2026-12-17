// Conteúdo do guia "Como vender sites". Para mudar um texto, edite aqui.
// Cada etapa tem: título, resumo, os passos (lista) e, se quiser, uma dica
// e um botão que leva para a parte certa do NexLead.

export type EtapaGuia = {
  id: string;
  titulo: string;
  resumo: string;
  passos: string[];
  dica?: string;
  atalho?: { texto: string; href: string };
};

export const ETAPAS_DO_GUIA: EtapaGuia[] = [
  {
    id: "nicho",
    titulo: "Escolha um nicho e uma cidade",
    resumo: "Focar em um tipo de comércio deixa sua abordagem muito mais convincente.",
    passos: [
      "Escolha 1 nicho para começar (ex.: barbearias, oficinas, clínicas). Depois de pegar o jeito, você testa outros.",
      "Prefira nichos que dependem de clientes da região e que costumam ter dinheiro para investir: clínicas, oficinas, estética, academias e restaurantes são ótimos.",
      "Comece pela sua cidade ou por bairros perto de você: fica mais fácil gerar confiança (e até visitar pessoalmente).",
    ],
    dica: "Quem vende sempre para o mesmo nicho fica \"especialista\": você aprende as dúvidas, as objeções e os argumentos daquele tipo de negócio.",
  },
  {
    id: "leads",
    titulo: "Encontre os clientes certos",
    resumo: "Nem todo comércio sem site é um bom cliente. Escolha os mais promissores.",
    passos: [
      "Em \"Buscar clientes\", pesquise o nicho + a cidade. O NexLead só mostra comércios sem site.",
      "Dê prioridade aos marcados como \"Cliente quente\": muitas avaliações e nota alta mostram que o negócio tem movimento e cuida da reputação.",
      "Use o filtro \"Só celular\" para ficar só com quem você pode chamar no WhatsApp.",
      "Clique em \"Salvar\" nos que você vai abordar. Eles vão para \"Meus clientes\", onde você acompanha cada conversa.",
    ],
    atalho: { texto: "Buscar clientes", href: "/painel/buscar" },
  },
  {
    id: "preparar",
    titulo: "Prepare-se antes de chamar",
    resumo: "Dois minutos de pesquisa mudam completamente a conversa.",
    passos: [
      "Abra o comércio no Google Maps: veja as fotos, os serviços e o que os clientes elogiam nas avaliações.",
      "Veja se ele tem Instagram e como é (quantos seguidores, se posta com frequência).",
      "Confira os horários de funcionamento e planeje mandar mensagem num horário mais tranquilo (ex.: barbearia no meio da manhã, restaurante fora do almoço).",
      "Se possível, já tenha um modelo de site pronto para mostrar: mostrar algo pronto vende muito mais do que explicar.",
    ],
    dica: "Anote o que descobriu nas \"Anotações\" do cliente. Na hora da conversa você vai lembrar de tudo.",
  },
  {
    id: "contato",
    titulo: "Faça o primeiro contato",
    resumo: "Mensagem curta, educada e com uma pergunta simples no final.",
    passos: [
      "Use uma das mensagens de \"Primeiro contato\" (o nome do comércio já vem preenchido).",
      "Não mande textão nem áudio longo no primeiro contato. O objetivo é só conseguir uma resposta.",
      "Depois de enviar, mova o cliente para \"Contatado\" e marque uma data de retorno (ex.: \"Em 3 dias\").",
      "Faça poucos contatos por dia e com calma. Mandar a mesma mensagem para muita gente de uma vez faz o WhatsApp bloquear seu número.",
    ],
    atalho: { texto: "Ver mensagens prontas", href: "/painel/mensagens" },
  },
  {
    id: "retorno",
    titulo: "Faça o acompanhamento (retorno)",
    resumo: "A maioria das vendas acontece no 2º ou 3º contato, não no primeiro.",
    passos: [
      "Sem resposta em 2 ou 3 dias? Mande o \"Lembrete gentil\".",
      "Ainda sem resposta depois de 1 semana? Mande a \"Última tentativa\" e mova para \"Perdido\". Dá para tentar de novo daqui a alguns meses.",
      "Respondeu com interesse? Mova para \"Negociando\" e mostre o modelo do site.",
      "Todo dia, confira em \"Meus clientes\" os cartões marcados com \"Retornar hoje\" ou \"Atrasado\".",
    ],
    atalho: { texto: "Abrir Meus clientes", href: "/painel/leads" },
  },
  {
    id: "preco",
    titulo: "Defina quanto cobrar",
    resumo: "Tenha seus preços definidos antes da conversa, para passar segurança.",
    passos: [
      "Site simples de 1 página (serviços, fotos, horários, mapa e WhatsApp): uma faixa comum para quem está começando é de R$ 300 a R$ 800.",
      "Site mais completo (várias páginas, cardápio, galeria grande): costuma ficar entre R$ 800 e R$ 2.000.",
      "Ofereça também uma manutenção mensal (ex.: R$ 50 a R$ 150 por mês) para atualizar fotos, preços e cuidar da hospedagem. Isso vira uma renda que se repete todo mês.",
      "Sempre ofereça parcelamento ou uma versão mais simples para quem achar caro.",
    ],
    dica: "Esses valores são só uma referência para começar. Ajuste conforme a sua cidade, o tamanho do negócio e a sua experiência, e suba o preço conforme ganhar portfólio.",
  },
  {
    id: "fechar",
    titulo: "Feche o negócio com segurança",
    resumo: "Combine tudo por escrito antes de começar.",
    passos: [
      "Mande a proposta por escrito (use a mensagem \"Enviar a proposta\"): o que está incluso, valor, forma de pagamento e prazo.",
      "Peça uma entrada antes de começar (ex.: 50% no Pix) e o restante na entrega.",
      "Peça ao cliente as fotos, a lista de serviços/preços e a logo (se tiver).",
      "Ao fechar, mova o cliente para \"Fechado\" e informe o valor: ele entra no seu \"Faturado\".",
    ],
  },
  {
    id: "entregar",
    titulo: "Entregue o site",
    resumo: "Coloque o site no ar e mostre para o cliente como ele ajuda o negócio.",
    passos: [
      "Coloque o site no ar com um endereço próprio: hospedagem grátis na Netlify + domínio \".com.br\" no Registro.br (cerca de R$ 40 por ano, pago pelo cliente, no nome dele). O passo a passo completo está no botão abaixo.",
      "Teste o site no celular: botão do WhatsApp, telefone, \"Como chegar\" e horários.",
      "Adicione o link do site no Perfil da Empresa do Google (Google Maps) e na bio do Instagram do cliente. Assim ele já começa a receber visitas.",
      "Combine com o cliente como ele vai pedir alterações no futuro (é aí que entra a manutenção mensal).",
    ],
    atalho: { texto: "Como colocar o site no ar", href: "/painel/guia/publicar" },
  },
  {
    id: "indicacao",
    titulo: "Peça indicação e depoimento",
    resumo: "Cliente satisfeito é o jeito mais barato de conseguir o próximo cliente.",
    passos: [
      "Uma ou duas semanas depois da entrega, pergunte como está indo e se ele recebeu contatos pelo site.",
      "Peça um depoimento curto (pode ser um print da conversa, com permissão) para mostrar aos próximos clientes.",
      "Peça indicação de outros comerciantes (use a mensagem \"Entrega e pedido de indicação\").",
      "Guarde os sites entregues como portfólio: \"olha o site que fiz para a barbearia aqui do lado\" convence muito.",
    ],
    atalho: { texto: "Buscar mais clientes", href: "/painel/buscar" },
  },
];
