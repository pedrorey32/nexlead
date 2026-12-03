"use client";

// Tela de erro do painel: aparece se algo der errado ao carregar uma página
// (ex.: internet caiu, banco fora do ar). O menu continua funcionando.
import { useEffect } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErroPainel({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // Mostra o erro técnico no console do navegador (útil para investigar).
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
        <TriangleAlert className="size-7" />
      </span>
      <h1 className="mt-4 text-xl font-bold">Ops! Algo deu errado</h1>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        Não conseguimos carregar esta página. Confira sua internet e tente de novo. Se continuar,
        aguarde alguns minutos.
      </p>
      <Button onClick={reset} className="mt-6">
        <RotateCcw /> Tentar de novo
      </Button>
      {error.digest && (
        <p className="mt-4 text-xs text-muted-foreground/70">Código do erro: {error.digest}</p>
      )}
    </div>
  );
}
