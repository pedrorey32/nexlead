"use client";

// Editor MANUAL do site (sem IA): clicar e digitar nos textos, trocar cores
// e fotos, e salvar. A parte que roda dentro do site está em src/lib/editor-site.ts.
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, MousePointerClick, Palette, Save, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { prepararHtmlParaEdicao } from "@/lib/editor-site";
import { reduzirFoto } from "@/lib/reduzir-foto";
import { salvarEdicao } from "../actions";

type Mensagem =
  | { nexlead: "cores"; cores: string[] }
  | { nexlead: "imagem-clicada"; id: string }
  | { nexlead: "mudou" }
  | { nexlead: "html"; html: string };

export function EditorSite({
  site,
  aoSair,
}: {
  site: { id: string; nome_comercio: string; html: string };
  aoSair: () => void;
}) {
  const router = useRouter();
  const quadro = useRef<HTMLIFrameElement>(null);
  const seletorDeFoto = useRef<HTMLInputElement>(null);
  // Foto do site que será trocada (null = inserir uma foto nova).
  const fotoParaTrocar = useRef<string | null>(null);
  // Quem está esperando o HTML final (ao salvar).
  const esperandoHtml = useRef<((html: string) => void) | null>(null);

  const [cores, setCores] = useState<string[]>([]); // cores atuais do site
  const [mudou, setMudou] = useState(false);
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [salvando, setSalvando] = useState(false);

  // O site com o "motor" do editor (montado uma vez só).
  const htmlDeEdicao = useMemo(() => prepararHtmlParaEdicao(site.html), [site.html]);

  // Manda um pedido para o site que está sendo editado.
  function enviarAoSite(mensagem: Record<string, unknown>) {
    quadro.current?.contentWindow?.postMessage(mensagem, "*");
  }

  // Recebe as mensagens do site (só aceita as que vêm da pré-visualização).
  useEffect(() => {
    function receber(evento: MessageEvent) {
      if (evento.source !== quadro.current?.contentWindow) return;
      const dados = evento.data as Mensagem;
      if (dados?.nexlead === "cores") setCores(dados.cores);
      if (dados?.nexlead === "mudou") setMudou(true);
      if (dados?.nexlead === "imagem-clicada") {
        fotoParaTrocar.current = dados.id;
        seletorDeFoto.current?.click();
      }
      if (dados?.nexlead === "html") {
        esperandoHtml.current?.(dados.html);
        esperandoHtml.current = null;
      }
    }
    window.addEventListener("message", receber);
    return () => window.removeEventListener("message", receber);
  }, []);

  // Troca uma cor do site (todas as vezes que ela aparece).
  function trocarCor(indice: number, nova: string) {
    const antiga = cores[indice];
    if (!antiga || antiga === nova) return;
    enviarAoSite({ nexlead: "trocar-cor", de: antiga, para: nova });
    setCores((atuais) => atuais.map((cor, i) => (i === indice ? nova : cor)));
    setMudou(true);
  }

  // Botão "Adicionar foto": insere uma foto nova onde está o cursor.
  function adicionarFoto() {
    fotoParaTrocar.current = null;
    seletorDeFoto.current?.click();
  }

  // Envia a foto escolhida e coloca no site (trocando ou inserindo).
  async function fotoEscolhida(evento: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    evento.target.value = ""; // permite escolher a mesma foto de novo
    if (!arquivo) return;

    setEnviandoFoto(true);
    try {
      const formulario = new FormData();
      formulario.append("foto", await reduzirFoto(arquivo), "foto.jpg");
      const resposta = await fetch("/api/sites/foto", { method: "POST", body: formulario });
      const dados = await resposta.json().catch(() => ({}));
      if (!resposta.ok) {
        toast.error(dados.erro ?? "Não foi possível enviar a foto.");
        return;
      }
      if (fotoParaTrocar.current) {
        enviarAoSite({ nexlead: "trocar-imagem", id: fotoParaTrocar.current, url: dados.url });
      } else {
        enviarAoSite({ nexlead: "inserir-imagem", url: dados.url });
      }
      setMudou(true);
    } catch {
      toast.error("Não foi possível ler a foto. Tente uma foto em JPG ou PNG.");
    } finally {
      setEnviandoFoto(false);
    }
  }

  // Pede o HTML final ao site (espera até 5 segundos).
  function pegarHtml() {
    return new Promise<string>((pronto, falhou) => {
      const limite = setTimeout(() => {
        esperandoHtml.current = null;
        falhou(new Error("sem resposta"));
      }, 5000);
      esperandoHtml.current = (html) => {
        clearTimeout(limite);
        pronto(html);
      };
      enviarAoSite({ nexlead: "pedir-html" });
    });
  }

  async function salvar() {
    setSalvando(true);
    try {
      const html = await pegarHtml();
      const resposta = await salvarEdicao(site.id, html);
      if (!resposta.ok) {
        toast.error(resposta.erro);
        return;
      }
      toast.success("Alterações salvas! O link do site já mostra a versão nova.");
      router.refresh();
      aoSair();
    } catch {
      toast.error("Não foi possível salvar. Tente de novo.");
    } finally {
      setSalvando(false);
    }
  }

  function cancelar() {
    if (mudou && !window.confirm("Sair sem salvar? As alterações feitas agora serão perdidas.")) return;
    aoSair();
  }

  return (
    <main className="flex flex-col gap-4">
      {/* ---------- Barra do editor ---------- */}
      <div className="sticky top-0 z-20 flex flex-col gap-3 rounded-2xl border bg-card/95 p-4 backdrop-blur lg:top-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-extrabold">Editando: {site.nome_comercio}</h1>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MousePointerClick className="size-4" /> Clique em qualquer texto do site e digite.
              Clique numa foto para trocar.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={cancelar} disabled={salvando}>
              <X /> Cancelar
            </Button>
            <Button onClick={salvar} disabled={salvando || enviandoFoto}>
              {salvando ? <Loader2 className="animate-spin" /> : <Save />}
              Salvar alterações
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t pt-3">
          {/* Cores do site */}
          {cores.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-sm font-medium">
                <Palette className="size-4 text-primary" /> Cores:
              </span>
              {cores.map((cor, indice) => (
                <label
                  key={indice}
                  title="Clique para trocar esta cor"
                  className="relative size-8 cursor-pointer overflow-hidden rounded-lg border-2 border-border shadow-sm transition-transform hover:scale-110"
                  style={{ backgroundColor: cor }}
                >
                  <input
                    type="color"
                    value={cor}
                    onChange={(e) => trocarCor(indice, e.target.value)}
                    className="absolute inset-0 cursor-pointer opacity-0"
                    aria-label={`Trocar a cor ${cor}`}
                  />
                </label>
              ))}
            </div>
          )}

          {/* Fotos */}
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={adicionarFoto} disabled={enviandoFoto}>
              {enviandoFoto ? <Loader2 className="animate-spin" /> : <ImagePlus />}
              {enviandoFoto ? "Enviando foto..." : "Adicionar foto"}
            </Button>
            <span className="text-xs text-muted-foreground">
              Clique no lugar do site onde quer a foto e depois aqui.
            </span>
          </div>
        </div>
      </div>

      <input
        ref={seletorDeFoto}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={fotoEscolhida}
      />

      {/* ---------- O site, editável ---------- */}
      <div className="overflow-hidden rounded-xl border shadow-2xl ring-2 ring-primary/40">
        <iframe
          ref={quadro}
          title={`Editando o site de ${site.nome_comercio}`}
          srcDoc={htmlDeEdicao}
          // Só scripts: o site continua isolado do NexLead (sem allow-same-origin).
          sandbox="allow-scripts"
          className="h-[75vh] w-full bg-white"
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Dicas: para apagar um texto ou uma foto, selecione e aperte Delete. Ctrl+Z desfaz a última
        digitação. Depois de salvar, o botão &quot;Desfazer última edição&quot; volta para a versão anterior.
      </p>
    </main>
  );
}
