// Fundo do site inteiro: manchas de luz azul que flutuam bem devagar.
// Fica atrás de tudo (-z-10) e não atrapalha cliques (pointer-events-none).
// As animações ficam em globals.css (classes "mancha-de-luz" e "deriva-*").
export function FundoAnimado() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="mancha-de-luz deriva-1 -top-[15%] -left-[10%] size-[45rem] bg-primary/20" />
      <div className="mancha-de-luz deriva-2 top-[30%] -right-[15%] size-[40rem] bg-[oklch(0.6_0.18_285)]/15" />
      <div className="mancha-de-luz deriva-3 -bottom-[20%] left-[20%] size-[42rem] bg-[oklch(0.7_0.13_215)]/12" />
      {/* Escurece levemente as bordas para o centro ficar mais legível */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--color-background)_100%)]" />
    </div>
  );
}
