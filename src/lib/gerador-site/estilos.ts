// Estilos de site que o assinante escolhe antes de gerar (janela "Escolha o estilo").
// Cada "id" é o mesmo de um esqueleto em esqueletos.ts (lá ficam as instruções
// completas para a IA). Este arquivo é pequeno e pode ir para o navegador.
// Miniaturas em public/estilos/ID.webp (print do topo de um site de exemplo).

export type EstiloSite = {
  id: string;
  nome: string;
  resumo: string; // frase curta que aparece embaixo da miniatura
};

export const ESTILOS_DE_SITE: EstiloSite[] = [
  {
    id: "classico",
    nome: "Clássico",
    resumo: "Título ao lado de um cartão com as informações. Equilibrado e confiável.",
  },
  {
    id: "editorial",
    nome: "Editorial",
    resumo: "Título enorme centralizado, estilo revista. Elegante e sofisticado.",
  },
  {
    id: "bloco-de-cor",
    nome: "Bloco de cor",
    resumo: "Metade da tela na cor da marca e serviços em mosaico. Moderno e ousado.",
  },
  {
    id: "imersivo",
    nome: "Imersivo",
    resumo: "Faixa escura com desenho geométrico e barra de destaques. Impactante.",
  },
];
