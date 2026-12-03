// Logo do NexLead: um pino de mapa (os comércios do Google Maps) com uma
// estrela de "brilho" (o site gerado com IA), dentro de um quadrado.
import { cn } from "@/lib/utils";

// Só o símbolo. Use invertido={true} quando estiver em cima de fundo azul.
export function SimboloNexLead({
  className,
  invertido = false,
}: {
  className?: string;
  invertido?: boolean;
}) {
  const corFundo = invertido ? "fill-white" : "fill-primary";
  const corPino = invertido ? "fill-primary" : "fill-white";
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8", className)}>
      <rect width="32" height="32" rx="9" className={corFundo} />
      <path
        d="M16 6.5c-4.1 0-7.4 3.2-7.4 7.2 0 5.2 5.9 10.2 6.8 10.9a1 1 0 0 0 1.2 0c.9-.7 6.8-5.7 6.8-10.9 0-4-3.3-7.2-7.4-7.2Z"
        className={corPino}
      />
      <path
        d="m16 9.6 1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1 1-2.6Z"
        className={corFundo}
      />
    </svg>
  );
}

// Símbolo + nome "NexLead".
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-xl font-extrabold tracking-tight", className)}>
      <SimboloNexLead />
      <span>
        Nex<span className="text-primary">Lead</span>
      </span>
    </span>
  );
}
