// Fundo do site inteiro: manchas de luz azul que flutuam bem devagar.
// Fica atrás de tudo (-z-10) e não atrapalha cliques (pointer-events-none).
// As animações ficam em globals.css (classes "mancha-de-luz" e "deriva-*").
//
// Cada mancha é um degradê redondo (leve para o computador/celular desenhar).
// Para deixar mais forte/fraco, mude a porcentagem da cor (ex.: 40% -> 50%).
import type { CSSProperties } from "react";

// Cor da mancha com transparência, ex.: cor("var(--color-primary)", 40)
const cor = (base: string, forca: number) =>
  ({ "--cor": `color-mix(in oklch, ${base} ${forca}%, transparent)` }) as CSSProperties;

export function FundoAnimado() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="mancha-de-luz deriva-1 -top-[15%] -left-[10%] size-[48rem]"
        style={cor("var(--color-primary)", 40)}
      />
      <div
        className="mancha-de-luz deriva-2 top-[25%] -right-[15%] size-[44rem]"
        style={cor("oklch(0.6 0.2 285)", 35)}
      />
      <div
        className="mancha-de-luz deriva-3 -bottom-[20%] left-[15%] size-[46rem]"
        style={cor("oklch(0.7 0.14 215)", 30)}
      />
      <div
        className="mancha-de-luz deriva-2 top-[55%] -left-[20%] size-[34rem] [animation-delay:-20s]"
        style={cor("var(--color-primary)", 25)}
      />
      {/* Escurece só um pouco as bordas para o texto continuar legível */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,color-mix(in_oklch,var(--color-background)_70%,transparent)_100%)]" />
    </div>
  );
}
