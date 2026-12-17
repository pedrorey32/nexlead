// Galeria "Prévias que você vai mostrar" da página inicial.
// Mostra miniaturas de prévias REAIS geradas pela IA do NexLead, para comércios
// fictícios (telefones e WhatsApp trocados por números inválidos).
// Arquivos em public/exemplos/: NOME.html (a página) e NOME.webp (miniatura ~20 KB).
// Para trocar um exemplo: gere uma prévia nova, salve como NOME.html e tire um print
// de 1440x960 reduzido para 800 px de largura em .webp.
// Cada exemplo usa um dos 4 estilos (esqueletos) que o assinante pode escolher,
// com o nome igual ao de src/lib/gerador-site/estilos.ts.
import Image from "next/image";
import { ExternalLink } from "lucide-react";

const EXEMPLOS = [
  { arquivo: "barbearia", nome: "Barbearia Navalha de Ouro", nicho: "Barbearia", estilo: "Editorial" },
  { arquivo: "salao", nome: "Studio Bella Flor", nicho: "Salão de beleza", estilo: "Bloco de cor" },
  { arquivo: "padaria", nome: "Padaria Trigo Dourado", nicho: "Padaria", estilo: "Clássico" },
  { arquivo: "oficina", nome: "Auto Center Pista Livre", nicho: "Oficina mecânica", estilo: "Imersivo" },
];

export function GaleriaExemplos() {
  return (
    <ul className="grid gap-6 sm:grid-cols-2">
      {EXEMPLOS.map((exemplo) => (
        <li key={exemplo.arquivo}>
          <a
            href={`/exemplos/${exemplo.arquivo}.html`}
            target="_blank"
            rel="noopener"
            className="group block overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10"
          >
            {/* "Janela de navegador" com a miniatura do site */}
            <div className="flex items-center gap-1.5 border-b bg-muted/40 px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-red-400/70" />
              <span className="size-2.5 rounded-full bg-amber-400/70" />
              <span className="size-2.5 rounded-full bg-emerald-400/70" />
            </div>
            <div className="overflow-hidden">
              <Image
                src={`/exemplos/${exemplo.arquivo}.webp`}
                alt={`Prévia de site criada pelo NexLead para ${exemplo.nome}`}
                width={800}
                height={533}
                sizes="(min-width: 640px) 50vw, 100vw"
                className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex items-center justify-between gap-3 px-5 py-4">
              <div>
                <p className="font-semibold">{exemplo.nome}</p>
                <p className="text-sm text-muted-foreground">
                  {exemplo.nicho} · Estilo {exemplo.estilo}
                </p>
              </div>
              <span className="flex items-center gap-1.5 text-sm font-medium text-primary">
                Ver prévia <ExternalLink className="size-4" />
              </span>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
