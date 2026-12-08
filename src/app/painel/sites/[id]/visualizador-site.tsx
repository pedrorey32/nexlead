"use client";

// Mostra o site gerado dentro de uma "moldura" (computador ou celular),
// com botões para baixar, ver em tela cheia e excluir.
//
// Segurança: o site roda dentro de um <iframe sandbox> SEM "allow-same-origin".
// Assim, mesmo que o HTML tenha algum código, ele não consegue acessar a
// sua conta do NexLead.
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  Monitor,
  Smartphone,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { excluirSite } from "../actions";
import { AlterarSite } from "./alterar-site";
import { LinkPublico } from "./link-publico";

type Site = {
  id: string;
  nome_comercio: string;
  origem: string;
  html: string;
  criado_em: string;
  lead_id: string | null;
  link_publico: string | null;
  alteracoes_usadas: number;
  tem_versao_anterior: boolean; // existe versão para o botão "Desfazer"
};

// Permissões do iframe: roda scripts e abre links (WhatsApp, Maps) em nova aba,
// mas fica isolado do NexLead.
const SANDBOX = "allow-scripts allow-popups allow-popups-to-escape-sandbox";

// "Barbearia do Zé" -> "barbearia-do-ze"
function nomeDoArquivo(nome: string) {
  const base = nome
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base || "site"}.html`;
}

export function VisualizadorSite({
  site,
  whatsappDoComercio,
  seuNome,
}: {
  site: Site;
  whatsappDoComercio: string | null; // para enviar o link direto ao comércio
  seuNome: string; // assina a mensagem com o link
}) {
  const router = useRouter();
  const [tela, setTela] = useState<"computador" | "celular">("computador");
  const [telaCheia, setTelaCheia] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  // Baixa o site como um arquivo .html (pronto para hospedar).
  function baixar() {
    const arquivo = new Blob([site.html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(arquivo);
    const link = document.createElement("a");
    link.href = url;
    link.download = nomeDoArquivo(site.nome_comercio);
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Site baixado! Procure o arquivo na pasta Downloads.");
  }

  async function excluir() {
    if (!window.confirm(`Excluir o site de "${site.nome_comercio}"? Isso não pode ser desfeito.`)) {
      return;
    }
    setExcluindo(true);
    const resposta = await excluirSite(site.id);
    if (!resposta.ok) {
      setExcluindo(false);
      toast.error(resposta.erro);
      return;
    }
    toast.success("Site excluído.");
    router.push("/painel/sites");
  }

  // Modo tela cheia: o site ocupa a janela inteira.
  if (telaCheia) {
    return (
      <div className="fixed inset-0 z-50 bg-background">
        <iframe
          title={`Site de ${site.nome_comercio}`}
          srcDoc={site.html}
          sandbox={SANDBOX}
          className="size-full bg-white"
        />
        <Button
          onClick={() => setTelaCheia(false)}
          className="absolute top-4 right-4 shadow-xl"
          size="sm"
        >
          <Minimize2 /> Sair da tela cheia
        </Button>
      </div>
    );
  }

  return (
    <main className="flex flex-col gap-5">
      {/* ---------- Barra de ações ---------- */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <Button variant="ghost" size="icon" asChild aria-label="Voltar">
            <Link href="/painel/sites">
              <ArrowLeft />
            </Link>
          </Button>
          <div>
            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-extrabold tracking-tight">
              {site.nome_comercio}
              {site.origem === "demonstracao" ? (
                <Badge variant="secondary">Demonstração</Badge>
              ) : (
                <Badge className="bg-primary/15 text-primary">Gerado com IA</Badge>
              )}
            </h1>
            <p className="text-sm text-muted-foreground">
              Criado em {new Date(site.criado_em).toLocaleString("pt-BR")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Computador / celular */}
          <div className="flex rounded-lg border p-0.5">
            {(
              [
                { id: "computador", texto: "Computador", icone: Monitor },
                { id: "celular", texto: "Celular", icone: Smartphone },
              ] as const
            ).map((opcao) => (
              <button
                key={opcao.id}
                type="button"
                onClick={() => setTela(opcao.id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  tela === opcao.id
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <opcao.icone className="size-4" /> {opcao.texto}
              </button>
            ))}
          </div>
          <Button variant="outline" onClick={() => setTelaCheia(true)}>
            <Maximize2 /> Tela cheia
          </Button>
          <Button onClick={baixar}>
            <Download /> Baixar site
          </Button>
          <Button
            variant="ghost"
            onClick={excluir}
            disabled={excluindo}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            aria-label="Excluir site"
          >
            {excluindo ? <Loader2 className="animate-spin" /> : <Trash2 />}
          </Button>
        </div>
      </div>

      {/* ---------- Link para enviar ao comércio ---------- */}
      <LinkPublico
        idSite={site.id}
        nomeComercio={site.nome_comercio}
        codigoInicial={site.link_publico}
        whatsappDoComercio={whatsappDoComercio}
        seuNome={seuNome}
      />

      {/* ---------- Alterações com IA (textos, cores, fotos) ---------- */}
      <AlterarSite
        idSite={site.id}
        alteracoesUsadas={site.alteracoes_usadas}
        temVersaoAnterior={site.tem_versao_anterior}
      />

      {site.origem === "demonstracao" && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-muted-foreground">
          <strong className="text-foreground">Modo de demonstração:</strong> este site foi montado a
          partir de um modelo pronto, sem IA e sem gastar crédito. Quando a chave da Anthropic for
          configurada, cada site será criado sob medida pela IA.
        </p>
      )}

      {/* ---------- Moldura com o site ---------- */}
      <div className="flex justify-center rounded-2xl border bg-muted/30 p-3 sm:p-6">
        {tela === "computador" ? (
          <div className="w-full overflow-hidden rounded-xl border shadow-2xl">
            {/* Barrinha estilo navegador */}
            <div className="flex items-center gap-1.5 border-b bg-card px-3 py-2">
              <span className="size-2.5 rounded-full bg-red-400/80" />
              <span className="size-2.5 rounded-full bg-amber-400/80" />
              <span className="size-2.5 rounded-full bg-emerald-400/80" />
              <span className="ml-3 truncate rounded-md bg-muted px-3 py-0.5 text-xs text-muted-foreground">
                {nomeDoArquivo(site.nome_comercio).replace(".html", "")}.com.br
              </span>
            </div>
            <iframe
              title={`Site de ${site.nome_comercio}`}
              srcDoc={site.html}
              sandbox={SANDBOX}
              className="h-[70vh] w-full bg-white"
            />
          </div>
        ) : (
          // Moldura de celular
          <div className="rounded-[2.5rem] border-[10px] border-neutral-800 bg-neutral-800 shadow-2xl">
            <iframe
              title={`Site de ${site.nome_comercio} no celular`}
              srcDoc={site.html}
              sandbox={SANDBOX}
              className="h-[70vh] max-h-[760px] w-[375px] max-w-[80vw] rounded-[1.8rem] bg-white"
            />
          </div>
        )}
      </div>
    </main>
  );
}
