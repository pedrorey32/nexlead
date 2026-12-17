// Os 4 "esqueletos" (modelos de layout) usados na prévia do site feita com IA.
// O assinante ESCOLHE um deles antes de gerar (janela em botao-gerar-site.tsx,
// nomes e miniaturas em estilos.ts); se não vier escolha válida, o servidor
// sorteia. O esqueleto vai para a IA junto com os
// dados do comércio. Assim, dois sites do mesmo nicho saem com caras diferentes,
// mas sempre com a mesma qualidade (as regras gerais ficam em ia.ts).
//
// Cada esqueleto define só o LAYOUT do cabeçalho, do topo, dos serviços e das
// informações. O CONTEÚDO (4 serviços, horários, endereço, contato) é o mesmo.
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
- Cabeçalho: monograma e nome à esquerda, links no centro, botão de contato à direita.
- Topo: duas colunas (60/40). Esquerda: sobretítulo pequeno em caixa alta espaçada (tipo de comércio + bairro), título grande, subtítulo, 2 botões e uma fileira de 2 informações reais com ícones. Direita: um CARTÃO com sombra suave contendo monograma, nome, endereço e telefone. Ao fundo, uma forma desfocada da cor de destaque. No celular o cartão vai para baixo do texto.
- Serviços: grade de 4 cartões (2x2 no tablet, 4 em linha no computador), cada um com ícone em quadrado arredondado, nome e descrição.
- Informações: cartão largo dividido em duas colunas: horários de um lado, endereço e botão "Como chegar" do outro.`,
  },
  {
    id: "editorial",
    nome: "Editorial",
    descricao: `ESQUELETO "EDITORIAL" (estilo revista, tipografia protagonista, sem cartões)
- Cabeçalho: nome do comércio centralizado em fonte de título, links pequenos em caixa alta logo abaixo. Linha fina de 1px embaixo.
- Topo: CENTRALIZADO e grande. Uma linha pequena com "Bairro · Cidade" entre dois traços finos; título ENORME (clamp(3rem, 9vw, 7rem)), com uma palavra em itálico na cor de destaque; subtítulo curto; 2 botões lado a lado. Fundo liso, com no máximo um grande monograma em marca d'água bem clarinho atrás do título.
- Serviços: SEM cartões. Lista numerada em 2 colunas: número grande "01" na cor de destaque, nome do serviço em fonte de título e descrição; itens separados por uma linha fina horizontal.
- Informações: duas colunas; horários com linhas pontilhadas ligando dia e horário (estilo cardápio) e, do outro lado, endereço e botão.
- Cantos quase retos (raio 4-6px), linhas finas, muito espaço em branco.`,
  },
  {
    id: "bloco-de-cor",
    nome: "Bloco de cor",
    descricao: `ESQUELETO "BLOCO DE COR" (moderno, ousado, mosaico)
- Cabeçalho: compacto, com o botão de contato em formato de pílula.
- Topo: tela dividida 50/50 (min-height ~80vh). Uma metade é um BLOCO SÓLIDO na cor de destaque (ou num tom escuro dela) com o monograma GIGANTE, o nome do comércio e, se houver, a nota do Google grande em branco; a outra metade, sobre fundo neutro, tem o título, subtítulo e 2 botões. No celular o bloco de cor vem primeiro, mais baixo (~40vh), e as duas metades têm padding de 40px 24px (o texto nunca encosta na borda).
- Serviços: MOSAICO "bento" com os 4 serviços: um bloco grande na cor de destaque com o serviço principal e 3 blocos menores; cantos bem arredondados (20-28px). No celular, os 4 blocos ficam um embaixo do outro, em largura total.
- Informações: bloco arredondado grande, escuro ou na cor de destaque, com horários e endereço lado a lado em texto claro.`,
  },
  {
    id: "imersivo",
    nome: "Faixa imersiva",
    descricao: `ESQUELETO "FAIXA IMERSIVA" (impactante, com profundidade)
- Cabeçalho: transparente sobre o topo, com texto claro.
- Topo: faixa de largura TOTAL com fundo ESCURO derivado da cor de destaque (mesmo em nichos claros), com um padrão geométrico grande feito em CSS (círculos concêntricos, linhas diagonais ou grade) em baixa opacidade e um brilho radial da cor de destaque. Texto claro alinhado à esquerda: sobretítulo, título grande, subtítulo e 2 botões. Na base, uma BARRA DE INFORMAÇÕES (cartão largo) SOBREPOSTA metade na faixa escura e metade na seção seguinte, com 2 ou 3 colunas: avaliação (se houver), bairro e telefone. Em cada coluna: ícone à esquerda e, ao lado, o valor em uma única linha (white-space: nowrap, ~1.1rem) com a legenda pequena embaixo dele.
- Serviços: 4 linhas em duas colunas, cada uma com um ícone grande dentro de um círculo de 72px e o texto ao lado.
- Informações: outra faixa escura com o mesmo padrão, horários de um lado e endereço com botão do outro; o rodapé continua essa faixa.`,
  },
];

// Sorteia um esqueleto. Passe o "id" para forçar um específico (útil em testes).
export function escolherEsqueleto(id?: string): Esqueleto {
  const escolhido = id ? ESQUELETOS.find((e) => e.id === id) : undefined;
  return escolhido ?? ESQUELETOS[Math.floor(Math.random() * ESQUELETOS.length)];
}
