"use client";

// Formulário de busca + lista de resultados.
// Cada busca traz 1 página (até 20 comércios) e gasta 1 crédito.
// O botão "Carregar mais 20" busca a próxima página e gasta mais 1 crédito.
// Filtros e ordenação acontecem só na tela (não gastam crédito).
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownWideNarrow,
  Coins,
  Loader2,
  MapPin,
  Plus,
  Search,
  Smartphone,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Lead } from "@/lib/google-places";
import { cn } from "@/lib/utils";
import { CartaoLead, CartaoLeadCarregando } from "./cartao-lead";

// Sugestões que aparecem ao digitar o nicho (o usuário pode digitar qualquer outro).
const SUGESTOES_DE_NICHO = [
  "Barbearia",
  "Salão de beleza",
  "Manicure",
  "Pizzaria",
  "Hamburgueria",
  "Padaria",
  "Restaurante",
  "Lanchonete",
  "Açaí",
  "Oficina mecânica",
  "Borracharia",
  "Lava-rápido",
  "Pet shop",
  "Clínica veterinária",
  "Academia",
  "Estúdio de pilates",
  "Clínica odontológica",
  "Clínica de estética",
  "Loja de roupas",
  "Floricultura",
  "Chaveiro",
  "Eletricista",
  "Encanador",
  "Assistência técnica de celular",
];

// Atalhos clicáveis mostrados antes da primeira busca.
const NICHOS_RAPIDOS = [
  "Barbearia",
  "Pizzaria",
  "Salão de beleza",
  "Oficina mecânica",
  "Pet shop",
  "Padaria",
];

type Ordem = "relevancia" | "avaliacoes" | "nota";
const OPCOES_DE_ORDEM: { valor: Ordem; texto: string }[] = [
  { valor: "relevancia", texto: "Relevância" },
  { valor: "avaliacoes", texto: "Mais avaliações" },
  { valor: "nota", texto: "Melhor nota" },
];

// O que fica guardado da busca atual (para o "Carregar mais").
type Resultado = {
  nicho: string;
  cidade: string;
  leads: Lead[];
  totalAnalisados: number;
  proximaPagina: string | null; // null = não há mais resultados
};

// A última busca fica guardada na ABA do navegador (sessionStorage) para não
// sumir quando o usuário troca de página — ele já pagou 1 crédito por ela.
// Some sozinha ao fechar a aba e é apagada ao clicar em "Sair".
const CHAVE_ULTIMA_BUSCA = "nexlead:ultima-busca";
type BuscaGuardada = {
  resultado: Resultado;
  salvos: string[];
  demonstracao: boolean;
};

export function FormularioBusca({ creditosIniciais }: { creditosIniciais: number }) {
  const router = useRouter();
  const [nicho, setNicho] = useState("");
  const [cidade, setCidade] = useState("");
  const [creditos, setCreditos] = useState(creditosIniciais);
  const [buscando, setBuscando] = useState(false);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [ordem, setOrdem] = useState<Ordem>("relevancia");
  const [soCelular, setSoCelular] = useState(false);
  // "place_id" dos comércios que o usuário já salvou em "Meus leads".
  const [salvos, setSalvos] = useState<Set<string>>(new Set());
  // true = a busca devolveu dados fictícios (modo de demonstração, sem chave do Google).
  const [demonstracao, setDemonstracao] = useState(false);
  // Evita gravar antes de ler a busca guardada (senão apagaria ela).
  const jaLeuGuardada = useRef(false);

  // Ao abrir a página: recupera a última busca desta aba (se houver).
  useEffect(() => {
    try {
      const texto = sessionStorage.getItem(CHAVE_ULTIMA_BUSCA);
      if (texto) {
        const guardada = JSON.parse(texto) as BuscaGuardada;
        setResultado(guardada.resultado);
        setSalvos(new Set(guardada.salvos));
        setDemonstracao(guardada.demonstracao);
        setNicho(guardada.resultado.nicho);
        setCidade(guardada.resultado.cidade);
      }
    } catch {
      sessionStorage.removeItem(CHAVE_ULTIMA_BUSCA); // dado estragado: descarta
    }
    jaLeuGuardada.current = true;
  }, []);

  // Sempre que o resultado muda, guarda de novo na aba.
  useEffect(() => {
    if (!jaLeuGuardada.current || !resultado) return;
    const guardada: BuscaGuardada = { resultado, salvos: [...salvos], demonstracao };
    try {
      sessionStorage.setItem(CHAVE_ULTIMA_BUSCA, JSON.stringify(guardada));
    } catch {
      // Navegador sem espaço ou bloqueado: só não guarda (a busca continua na tela).
    }
  }, [resultado, salvos, demonstracao]);

  // Chama a rota do servidor. Devolve os dados ou null (se deu erro).
  async function chamarBusca(nichoBusca: string, cidadeBusca: string, proximaPagina?: string) {
    try {
      const resposta = await fetch("/api/leads/buscar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nicho: nichoBusca, cidade: cidadeBusca, proximaPagina }),
      });
      const json = await resposta.json();
      if (!resposta.ok) {
        setErro(json.erro ?? "Algo deu errado na busca.");
        return null;
      }
      setCreditos(json.creditosRestantes);
      // Atualiza o "Seus créditos" do menu lateral (vem do servidor).
      if (!json.demonstracao) router.refresh();
      return json as {
        leads: Lead[];
        totalAnalisados: number;
        proximaPagina: string | null;
        jaSalvos: string[];
        demonstracao: boolean;
      };
    } catch {
      setErro("Sem conexão com o servidor. Confira se o site está rodando.");
      return null;
    }
  }

  // Nova busca: substitui os resultados anteriores.
  async function buscar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);
    const nichoLimpo = nicho.trim();
    const cidadeLimpa = cidade.trim();

    setBuscando(true);
    setResultado(null);
    const json = await chamarBusca(nichoLimpo, cidadeLimpa);
    setBuscando(false);
    if (!json) return;

    setResultado({ nicho: nichoLimpo, cidade: cidadeLimpa, ...json });
    setSalvos(new Set(json.jaSalvos));
    setDemonstracao(json.demonstracao);
    setOrdem("relevancia");
    setSoCelular(false);
    toast.success(`${json.leads.length} comércios sem site encontrados.`);
  }

  // "Carregar mais 20": busca a próxima página e junta com o que já tem.
  async function carregarMais() {
    if (!resultado?.proximaPagina) return;
    setErro(null);
    setCarregandoMais(true);
    const json = await chamarBusca(resultado.nicho, resultado.cidade, resultado.proximaPagina);
    setCarregandoMais(false);
    if (!json) return;

    // Evita mostrar o mesmo comércio duas vezes.
    const idsJaMostrados = new Set(resultado.leads.map((lead) => lead.id));
    const novos = json.leads.filter((lead) => !idsJaMostrados.has(lead.id));

    setResultado({
      ...resultado,
      leads: [...resultado.leads, ...novos],
      totalAnalisados: resultado.totalAnalisados + json.totalAnalisados,
      proximaPagina: json.proximaPagina,
    });
    setSalvos((anteriores) => new Set([...anteriores, ...json.jaSalvos]));
    toast.success(`+${novos.length} comércios sem site.`);
  }

  // Aplica o filtro "só celular" e a ordenação escolhida.
  const leadsVisiveis = useMemo(() => {
    if (!resultado) return [];
    const lista = soCelular
      ? resultado.leads.filter((lead) => lead.whatsapp)
      : [...resultado.leads];
    if (ordem === "avaliacoes") lista.sort((a, b) => b.totalAvaliacoes - a.totalAvaliacoes);
    if (ordem === "nota") lista.sort((a, b) => (b.avaliacao ?? 0) - (a.avaliacao ?? 0));
    return lista;
  }, [resultado, ordem, soCelular]);

  const semCreditos = creditos <= 0;
  const ocupado = buscando || carregandoMais;

  return (
    <div className="flex flex-col gap-6">
      {/* ---------- Formulário ---------- */}
      <Card className="shadow-sm">
        <CardContent>
          <form onSubmit={buscar} className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <div className="flex flex-col gap-2">
              <Label htmlFor="nicho">O que você procura?</Label>
              <div className="relative">
                <Store className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="nicho"
                  name="nicho"
                  list="sugestoes-nicho"
                  placeholder="Ex.: Barbearia"
                  value={nicho}
                  onChange={(e) => setNicho(e.target.value)}
                  minLength={2}
                  maxLength={60}
                  required
                  className="h-11 pl-9"
                />
              </div>
              <datalist id="sugestoes-nicho">
                {SUGESTOES_DE_NICHO.map((sugestao) => (
                  <option key={sugestao} value={sugestao} />
                ))}
              </datalist>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cidade">Onde?</Label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="cidade"
                  name="cidade"
                  placeholder="Ex.: Moema, São Paulo"
                  value={cidade}
                  onChange={(e) => setCidade(e.target.value)}
                  minLength={2}
                  maxLength={80}
                  required
                  className="h-11 pl-9"
                />
              </div>
            </div>
            <Button type="submit" disabled={ocupado || semCreditos} className="h-11 px-6">
              {buscando ? (
                <>
                  <Loader2 className="animate-spin" /> Buscando...
                </>
              ) : (
                <>
                  <Search /> Buscar
                </>
              )}
            </Button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm text-muted-foreground">
            <p>
              Cada busca analisa até 20 comércios e usa <strong className="text-foreground">1 crédito</strong>.
            </p>
            <Badge
              variant={semCreditos ? "destructive" : "secondary"}
              className="gap-1 px-2.5 py-1 text-sm"
            >
              <Coins className="size-3.5" />
              {creditos} {creditos === 1 ? "crédito" : "créditos"}
            </Badge>
          </div>
          {semCreditos && (
            <p className="mt-3 text-sm text-destructive">
              Seus créditos de busca deste mês acabaram. Eles são renovados todo mês junto com o seu plano.
            </p>
          )}
          {erro && (
            <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {erro}
            </p>
          )}
        </CardContent>
      </Card>

      {/* ---------- Antes da primeira busca ---------- */}
      {!resultado && !buscando && (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
            <Search className="size-7" />
          </span>
          <h2 className="mt-4 text-lg font-bold">Comece por um nicho</h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Dica: busque por <strong>bairro</strong> em vez da cidade inteira. Os
            resultados ficam mais próximos e você acha mais comércios sem site.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {NICHOS_RAPIDOS.map((sugestao) => (
              <button
                key={sugestao}
                type="button"
                onClick={() => {
                  setNicho(sugestao);
                  document.getElementById("cidade")?.focus();
                }}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors hover:border-primary hover:text-primary",
                  nicho === sugestao && "border-primary bg-accent text-primary",
                )}
              >
                {sugestao}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ---------- Carregando a primeira página ---------- */}
      {buscando && (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <CartaoLeadCarregando key={i} />
          ))}
        </div>
      )}

      {/* ---------- Resultados ---------- */}
      {resultado && (
        <section className="flex flex-col gap-4">
          {demonstracao && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
              <strong>Modo de demonstração:</strong> estes comércios são fictícios e a busca não
              gastou créditos. Os resultados reais aparecem quando a chave do Google
              (GOOGLE_PLACES_API_KEY) for cadastrada no .env.local.
            </div>
          )}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-muted-foreground">
              <strong className="text-lg text-foreground">{resultado.leads.length}</strong>{" "}
              sem site de {resultado.totalAnalisados} analisados para{" "}
              <strong className="text-foreground">
                {resultado.nicho} em {resultado.cidade}
              </strong>
            </p>

            {resultado.leads.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={soCelular ? "default" : "outline"}
                  onClick={() => setSoCelular(!soCelular)}
                >
                  <Smartphone /> Só celular
                </Button>
                <div className="flex items-center gap-1 rounded-lg border bg-card p-1">
                  <ArrowDownWideNarrow className="ml-1 size-4 text-muted-foreground" />
                  {OPCOES_DE_ORDEM.map((opcao) => (
                    <button
                      key={opcao.valor}
                      type="button"
                      onClick={() => setOrdem(opcao.valor)}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                        ordem === opcao.valor
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {opcao.texto}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {leadsVisiveis.length === 0 ? (
            <div className="rounded-2xl border border-dashed bg-card px-6 py-10 text-center text-sm text-muted-foreground">
              {resultado.leads.length > 0
                ? "Nenhum comércio com celular nesta lista. Desligue o filtro \"Só celular\"."
                : resultado.proximaPagina
                  ? "Nenhum comércio sem site nesta página. Carregue mais resultados abaixo ou tente outro bairro."
                  : "Todos os comércios encontrados já têm site. Tente outro nicho ou um bairro diferente."}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {leadsVisiveis.map((lead) => (
                <CartaoLead
                  key={lead.id}
                  lead={lead}
                  salvo={salvos.has(lead.id)}
                  aoSalvar={(id) => setSalvos((anteriores) => new Set(anteriores).add(id))}
                />
              ))}
              {carregandoMais &&
                Array.from({ length: 2 }).map((_, i) => <CartaoLeadCarregando key={`c${i}`} />)}
            </div>
          )}

          {resultado.proximaPagina ? (
            <div className="flex flex-col items-center gap-1 pt-2">
              <Button
                variant="outline"
                size="lg"
                onClick={carregarMais}
                disabled={ocupado || semCreditos}
              >
                {carregandoMais ? (
                  <>
                    <Loader2 className="animate-spin" /> Carregando...
                  </>
                ) : (
                  <>
                    <Plus /> Carregar mais 20
                  </>
                )}
              </Button>
              <span className="text-xs text-muted-foreground">Usa 1 crédito</span>
            </div>
          ) : (
            <p className="pt-2 text-center text-sm text-muted-foreground">
              Fim dos resultados para esta busca. Tente um bairro vizinho para achar mais. 🗺️
            </p>
          )}

          {/* Atribuição exigida pelos termos de uso do Google. */}
          <p className="text-right text-xs text-muted-foreground">Dados: Google Maps</p>
        </section>
      )}
    </div>
  );
}
