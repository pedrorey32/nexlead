"use client";

// Links do menu do painel. Fica em um componente "do navegador" porque
// precisa saber em qual página o usuário está, para destacar o link atual.
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CreditCard,
  Globe,
  GraduationCap,
  Home,
  MessageSquareText,
  Search,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ITENS = [
  { href: "/painel", texto: "Início", icone: Home },
  { href: "/painel/buscar", texto: "Buscar leads", icone: Search },
  // Itens das próximas fases (aparecem desativados com "em breve").
  { href: "/painel/leads", texto: "Meus leads", icone: Users },
  { href: "/painel/mensagens", texto: "Mensagens prontas", icone: MessageSquareText },
  { href: "/painel/guia", texto: "Como vender sites", icone: GraduationCap },
  { href: "/painel/sites", texto: "Sites gerados", icone: Globe, emBreve: true },
  { href: "/painel/plano", texto: "Meu plano", icone: CreditCard, emBreve: true },
];

// orientacao "vertical" = menu lateral (computador); "horizontal" = celular.
export function MenuPainel({ orientacao }: { orientacao: "vertical" | "horizontal" }) {
  const caminho = usePathname();

  return (
    <nav
      className={cn(
        "flex gap-1",
        orientacao === "vertical" ? "flex-col" : "overflow-x-auto pb-1",
      )}
    >
      {ITENS.map((item) => {
        const ativo = caminho === item.href;
        const classes = cn(
          "flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          ativo
            ? "bg-primary/15 text-primary ring-1 ring-primary/25"
            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
          item.emBreve && "pointer-events-none opacity-50",
        );

        const conteudo = (
          <>
            <item.icone className="size-4" />
            {item.texto}
            {item.emBreve && orientacao === "vertical" && (
              <span className="ml-auto rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                em breve
              </span>
            )}
          </>
        );

        return item.emBreve ? (
          <span key={item.href} className={classes} aria-disabled="true">
            {conteudo}
          </span>
        ) : (
          <Link key={item.href} href={item.href} className={classes}>
            {conteudo}
          </Link>
        );
      })}
    </nav>
  );
}
