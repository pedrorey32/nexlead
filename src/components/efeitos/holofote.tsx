"use client";

// Brilho azul que segue o mouse dentro da área onde foi colocado.
// Coloque dentro de um elemento com "relative" (ex.: o topo da página inicial).
import { useEffect, useRef } from "react";

export function Holofote() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const brilho = ref.current;
    const area = brilho?.parentElement;
    if (!brilho || !area) return;

    // Atualiza a posição do brilho conforme o mouse se mexe.
    function mover(evento: MouseEvent) {
      const caixa = area!.getBoundingClientRect();
      brilho!.style.setProperty("--x", `${evento.clientX - caixa.left}px`);
      brilho!.style.setProperty("--y", `${evento.clientY - caixa.top}px`);
      brilho!.style.opacity = "1";
    }
    function sair() {
      brilho!.style.opacity = "0";
    }

    area.addEventListener("mousemove", mover);
    area.addEventListener("mouseleave", sair);
    return () => {
      area.removeEventListener("mousemove", mover);
      area.removeEventListener("mouseleave", sair);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500"
      style={{
        background:
          "radial-gradient(500px circle at var(--x, 50%) var(--y, 50%), color-mix(in oklch, var(--color-primary) 18%, transparent), transparent 70%)",
      }}
    />
  );
}
