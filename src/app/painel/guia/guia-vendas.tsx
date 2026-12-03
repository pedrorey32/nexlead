"use client";

// Guia "Como vender sites": etapas que abrem e fecham, com botão para marcar
// cada uma como concluída. O progresso fica salvo neste navegador
// (localStorage), já que é só um lembrete pessoal.
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ETAPAS_DO_GUIA } from "./conteudo";

const CHAVE_PROGRESSO = "nexlead-guia-concluidas";

export function GuiaVendas() {
  const [concluidas, setConcluidas] = useState<string[]>([]);
  const [aberta, setAberta] = useState<string | null>(ETAPAS_DO_GUIA[0].id);

  // Ao abrir a página, carrega o progresso salvo neste navegador.
  useEffect(() => {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_PROGRESSO) ?? "[]");
      if (Array.isArray(salvo)) setConcluidas(salvo);
    } catch {
      // Se o dado estiver estragado, começa do zero.
    }
  }, []);

  function alternar(id: string) {
    const jaConcluida = concluidas.includes(id);
    const nova = jaConcluida ? concluidas.filter((item) => item !== id) : [...concluidas, id];
    setConcluidas(nova);
    localStorage.setItem(CHAVE_PROGRESSO, JSON.stringify(nova));

    // Concluiu? Abre a próxima etapa que ainda falta.
    if (!jaConcluida) {
      const proxima = ETAPAS_DO_GUIA.find((etapa) => !nova.includes(etapa.id));
      setAberta(proxima?.id ?? null);
    }
  }

  const total = ETAPAS_DO_GUIA.length;
  const feitas = ETAPAS_DO_GUIA.filter((etapa) => concluidas.includes(etapa.id)).length;
  const porcentagem = Math.round((feitas / total) * 100);

  return (
    <div className="flex flex-col gap-6">
      {/* Barra de progresso */}
      <section className="rounded-2xl border bg-card p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">Seu progresso</span>
          <span className="text-muted-foreground">
            {feitas} de {total} etapas
          </span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${porcentagem}%` }}
          />
        </div>
        {feitas === total && (
          <p className="mt-3 text-sm font-medium text-success">
            🎉 Você completou o guia! Agora é repetir o processo e ganhar ritmo.
          </p>
        )}
      </section>

      {/* Etapas */}
      <ol className="flex flex-col gap-3">
        {ETAPAS_DO_GUIA.map((etapa, indice) => {
          const feita = concluidas.includes(etapa.id);
          const estaAberta = aberta === etapa.id;
          return (
            <li
              key={etapa.id}
              className={cn(
                "rounded-2xl border bg-card transition-colors",
                estaAberta && "border-primary/40",
              )}
            >
              {/* Cabeçalho: clicar abre/fecha */}
              <button
                type="button"
                onClick={() => setAberta(estaAberta ? null : etapa.id)}
                className="flex w-full items-center gap-4 p-4 text-left"
                aria-expanded={estaAberta}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                    feita ? "bg-success text-success-foreground" : "bg-primary/15 text-primary",
                  )}
                >
                  {feita ? <Check className="size-4" /> : indice + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block font-bold", feita && "text-muted-foreground line-through")}>
                    {etapa.titulo}
                  </span>
                  <span className="block text-sm text-muted-foreground">{etapa.resumo}</span>
                </span>
                <ChevronDown
                  className={cn(
                    "size-5 shrink-0 text-muted-foreground transition-transform",
                    estaAberta && "rotate-180",
                  )}
                />
              </button>

              {/* Conteúdo */}
              {estaAberta && (
                <div className="flex flex-col gap-4 border-t px-4 pt-4 pb-5 sm:pl-[4.25rem]">
                  <ul className="flex flex-col gap-2.5 text-sm leading-relaxed">
                    {etapa.passos.map((passo) => (
                      <li key={passo} className="flex gap-2.5">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                        {passo}
                      </li>
                    ))}
                  </ul>

                  {etapa.dica && (
                    <div className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
                      <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-400" />
                      <p className="text-muted-foreground">{etapa.dica}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant={feita ? "outline" : "default"}
                      onClick={() => alternar(etapa.id)}
                    >
                      <Check /> {feita ? "Desmarcar" : "Marcar como concluída"}
                    </Button>
                    {etapa.atalho && (
                      <Button size="sm" variant="outline" asChild>
                        <Link href={etapa.atalho.href}>
                          {etapa.atalho.texto} <ArrowRight />
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
