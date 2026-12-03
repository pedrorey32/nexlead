// Página 404: aparece quando alguém abre um endereço que não existe.
import Link from "next/link";
import { ArrowLeft, MapPinOff } from "lucide-react";
import { Logo } from "@/components/marca/logo";
import { Button } from "@/components/ui/button";

export default function PaginaNaoEncontrada() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 text-center">
      {/* Brilho azul de fundo */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 size-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/15 blur-3xl" />

      <div className="relative flex flex-col items-center">
        <Link href="/">
          <Logo />
        </Link>

        <span className="mt-12 flex size-16 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <MapPinOff className="size-8" />
        </span>
        <p className="mt-6 text-7xl font-extrabold tracking-tight text-primary">404</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Página não encontrada</h1>
        <p className="mt-2 max-w-sm text-muted-foreground">
          Esse endereço não existe no mapa. Talvez o link esteja errado ou a página tenha mudado de
          lugar.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/painel">Ir para o painel</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft /> Página inicial
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
