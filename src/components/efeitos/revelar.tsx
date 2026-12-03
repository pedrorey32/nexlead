"use client";

// Faz o conteúdo "aparecer" (subindo e clareando) quando entra na tela
// durante a rolagem. Use: <Revelar>...</Revelar> ou <Revelar atraso={150}>.
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function Revelar({
  children,
  atraso = 0, // espera (em milissegundos) antes de aparecer, para efeito "em cascata"
  className,
}: {
  children: React.ReactNode;
  atraso?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento) return;
    // Observa quando o elemento entra na tela; depois de aparecer, para de observar.
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setVisivel(true);
          observador.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${atraso}ms` }}
      className={cn("revelar", visivel && "visivel", className)}
    >
      {children}
    </div>
  );
}
