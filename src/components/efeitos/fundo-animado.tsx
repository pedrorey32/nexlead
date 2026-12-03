// Fundo do site inteiro: manchas de luz azul que flutuam bem devagar.
// Fica atrás de tudo (-z-10) e não atrapalha cliques (pointer-events-none).
// As animações ficam em globals.css (classes "mancha-de-luz" e "deriva-*").
// Para deixar mais forte/fraco, mude o número depois da "/" (ex.: bg-primary/40).
export function FundoAnimado() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="mancha-de-luz deriva-1 -top-[15%] -left-[10%] size-[48rem] bg-primary/40" />
      <div className="mancha-de-luz deriva-2 top-[25%] -right-[15%] size-[44rem] bg-[oklch(0.6_0.2_285)]/35" />
      <div className="mancha-de-luz deriva-3 -bottom-[20%] left-[15%] size-[46rem] bg-[oklch(0.7_0.14_215)]/30" />
      <div className="mancha-de-luz deriva-2 top-[55%] -left-[20%] size-[34rem] bg-primary/25 [animation-delay:-20s]" />
      {/* Escurece só um pouco as bordas para o texto continuar legível */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,color-mix(in_oklch,var(--color-background)_70%,transparent)_100%)]" />
    </div>
  );
}
