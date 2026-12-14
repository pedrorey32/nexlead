// Os 4 "esqueletos" (modelos de layout) usados na geração de sites com IA.
// O assinante ESCOLHE um deles antes de gerar (janela em botao-gerar-site.tsx,
// nomes e miniaturas em estilos.ts); se não vier escolha válida, o servidor
// sorteia. O esqueleto vai para a IA junto com os
// dados do comércio. Assim, dois sites do mesmo nicho saem com caras diferentes,
// mas sempre com a mesma qualidade (as regras gerais ficam em ia.ts).
//
// Cada esqueleto define o LAYOUT (composição do topo, formato de cada seção e
// ordem). O CONTEÚDO obrigatório (serviços, horários, mapa, contato...) é o mesmo.
// Para criar um esqueleto novo, copie um bloco e mude a descrição.

export type Esqueleto = {
  id: string;
  nome: string;
  descricao: string; // instruções de layout que vão para a IA
};

export const ESQUELETOS: Esqueleto[] = [
  {
    id: "classico",
    nome: "Clássico com cartão",
    descricao: `ESQUELETO "CLÁSSICO COM CARTÃO" (equilibrado e confiável)
- Cabeçalho: fixo, monograma à esquerda, links no centro, botão de contato à direita; fundo com desfoque ao rolar.
- Topo: duas colunas (60/40). Esquerda: sobretítulo pequeno em caixa alta espaçada (tipo de comércio + bairro), título grande, subtítulo, 2 botões e uma fileira de 2-3 informações reais com ícones. Direita: um CARTÃO flutuante com sombra suave contendo monograma, nome, endereço, telefone e status "Aberto agora/Fechado agora". Ao fundo, formas desfocadas da cor de destaque e uma textura de pontos sutil. No celular o cartão vai para baixo do texto.
- Serviços: grade de cartões (2 colunas no tablet, 3 no computador), cada um com ícone em quadrado arredondado, nome e descrição; um número pequeno "01, 02..." no canto do cartão.
- Diferenciais: 3 colunas com uma linha fina em cima de cada uma, ícone, título e frase.
- Avaliação (se houver): bloco centralizado com a nota enorme, estrelas e o total de avaliações.
- Horários: tabela de duas colunas dentro de um cartão, dia de hoje destacado.
- Localização: duas colunas, endereço e botão "Como chegar" de um lado, mapa com cantos arredondados do outro.
- Chamada final: faixa larga com a cor de destaque, título e botão.
- Rodapé: 3 colunas (marca, contato, horário resumido) e linha de copyright.
- Todo título de seção tem um sobretítulo pequeno em caixa alta acima dele.`,
  },
  {
    id: "editorial",
    nome: "Editorial",
    descricao: `ESQUELETO "EDITORIAL" (estilo revista, tipografia protagonista, quase sem cartões)
- Cabeçalho: simples e não fixo, nome do comércio centralizado em fonte de título, links pequenos em caixa alta logo abaixo, separados por pontos. Linha fina de 1px embaixo.
- Topo: CENTRALIZADO e grande. Uma linha pequena com "Bairro · Cidade" entre dois traços finos; título ENORME ocupando a largura (clamp(3rem, 9vw, 7rem)), com uma palavra em itálico ou na cor de destaque; subtítulo curto centralizado; 2 botões lado a lado; abaixo, uma faixa com 3 informações reais separadas por linhas verticais finas (avaliação, horário de hoje, endereço curto). Fundo liso, sem formas desfocadas: no máximo um grande monograma em marca d'água bem clarinho atrás do título.
- Serviços: SEM cartões. Lista numerada em 2 colunas: número grande "01" na cor de destaque, nome do serviço em fonte de título e descrição; cada item separado por uma linha fina horizontal.
- Diferenciais: uma única frase grande, em fonte de título, centralizada, como uma citação de revista sobre o atendimento (sem inventar fatos), seguida de 3 palavras-chave pequenas com ícones em linha.
- Avaliação (se houver): faixa horizontal fina entre linhas: "4,8" grande à esquerda, estrelas e texto à direita.
- Horários e Localização JUNTOS numa seção de duas colunas: horários em lista com linhas pontilhadas ligando dia e horário (estilo cardápio); do outro lado, endereço, botão e mapa.
- Chamada final: sem faixa colorida; título enorme centralizado e um botão.
- Rodapé: centralizado e mínimo, com nome, contato e copyright.
- Cantos quase retos (raio 4-6px), muitas linhas finas, muito espaço em branco.`,
  },
  {
    id: "bloco-de-cor",
    nome: "Bloco de cor",
    descricao: `ESQUELETO "BLOCO DE COR" (moderno, ousado, mosaico)
- Cabeçalho: fixo, compacto, com o botão de contato em formato de pílula.
- Topo: tela dividida 50/50 com altura de quase a tela inteira (min-height ~88vh). Uma metade é um BLOCO SÓLIDO na cor de destaque (ou num tom escuro dela) com o monograma GIGANTE, o nome do comércio e, se houver, a nota do Google grande em branco; a outra metade, sobre fundo neutro, tem o título, subtítulo, 2 botões e o status "Aberto agora". No celular o bloco de cor vem primeiro, mais baixo (~40vh).
- Serviços: MOSAICO tipo "bento": um bloco grande (ocupa 2 colunas e 2 linhas) na cor de destaque com o serviço principal, e os demais em blocos menores de tamanhos variados; cantos bem arredondados (20-28px).
- Diferenciais: faixa de largura total na cor de destaque (ou escura) com 3 itens em linha, ícones claros.
- Avaliação (se houver): dentro do mosaico ou em um bloco próprio com fundo de cor suave.
- Horários: 7 pequenos blocos lado a lado (um por dia, quebrando em 2 linhas no celular), com o dia de hoje preenchido com a cor de destaque.
- Localização: mapa em largura total (altura ~420px) com um cartão de endereço SOBREPOSTO no canto, contendo o botão "Como chegar".
- Chamada final: bloco arredondado grande na cor de destaque com título e botão em contraste.
- Rodapé: fundo escuro, simples.`,
  },
  {
    id: "imersivo",
    nome: "Faixa imersiva",
    descricao: `ESQUELETO "FAIXA IMERSIVA" (impactante, com profundidade)
- Cabeçalho: transparente sobre o topo, com texto claro; ao rolar, ganha fundo sólido.
- Topo: faixa de largura TOTAL com fundo ESCURO derivado da cor de destaque (mesmo em nichos claros), com um padrão geométrico grande feito em CSS (círculos concêntricos, linhas diagonais ou grade em perspectiva) em baixa opacidade e um brilho radial da cor de destaque. Texto claro alinhado à esquerda: sobretítulo, título grande, subtítulo e 2 botões. Logo abaixo, uma BARRA DE INFORMAÇÕES flutuante (cartão largo) SOBREPOSTA metade na faixa escura e metade na seção seguinte, com 3 colunas: avaliação, horário de hoje e bairro.
- Serviços: linhas em ZIGUE-ZAGUE: cada serviço ocupa uma linha com um ícone grande dentro de um círculo de 96px de um lado e o texto do outro, alternando os lados a cada linha.
- Diferenciais viram "Como funciona": 3 passos numerados ligados por uma linha (1. Chame no WhatsApp ou ligue, 2. Combine o melhor horário ou pedido, 3. Venha até nós), adaptados ao nicho.
- Avaliação (se houver): cartão escuro com a nota e estrelas.
- Horários e Localização: duas colunas; horários num cartão "fixo" (position: sticky no computador) ao lado do bloco de endereço e mapa.
- Chamada final: outra faixa escura com o mesmo padrão geométrico, título e botão.
- Rodapé: escuro, continuando a faixa final.`,
  },
];

// Sorteia um esqueleto. Passe o "id" para forçar um específico (útil em testes).
export function escolherEsqueleto(id?: string): Esqueleto {
  const escolhido = id ? ESQUELETOS.find((e) => e.id === id) : undefined;
  return escolhido ?? ESQUELETOS[Math.floor(Math.random() * ESQUELETOS.length)];
}
