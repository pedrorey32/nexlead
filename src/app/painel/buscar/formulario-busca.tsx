"use client";

// Formulário de busca + lista de resultados.
// Cada busca traz 1 página (até 20 comércios) e gasta 1 crédito.
// O botão "Carregar mais 20" busca a próxima página e gasta mais 1 crédito.
import { useState } from "react";
import { Loader2, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Lead } from "@/lib/google-places";
import { CartaoLead } from "./cartao-lead";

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

// O que fica guardado da busca atual (para o "Carregar mais").
type Resultado = {
  nicho: string;
  cidade: string;
  leads: Lead[];
  totalAnalisados: number;
  proximaPagina: string | null; // null = não há mais resultados
};

export function FormularioBusca({ creditosIniciais }: { creditosIniciais: number }) {
  const [creditos, setCreditos] = useState(creditosIniciais);
  const [buscando, setBuscando] = useState(false);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  // Chama a rota do servidor. Devolve os dados ou null (se deu erro).
  async function chamarBusca(nicho: string, cidade: string, proximaPagina?: string) {
    try {
      const resposta = await fetch("/api/leads/buscar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nicho, cidade, proximaPagina }),
      });
      const json = await resposta.json();
      if (!resposta.ok) {
        setErro(json.erro ?? "Algo deu errado na busca.");
        return null;
      }
      setCreditos(json.creditosRestantes);
      return json as {
        leads: Lead[];
        totalAnalisados: number;
        proximaPagina: string | null;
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

    const dados = new FormData(evento.currentTarget);
    const nicho = String(dados.get("nicho")).trim();
    const cidade = String(dados.get("cidade")).trim();

    setBuscando(true);
    const json = await chamarBusca(nicho, cidade);
    setBuscando(false);
    if (!json) return;

    setResultado({ nicho, cidade, ...json });
    toast.success(`${json.leads.length} comércios sem site encontrados.`);
  }

  // "Carregar mais 20": busca a próxima página e junta com o que já tem.
  async function carregarMais() {
    if (!resultado?.proximaPagina) return;
    setErro(null);
    setCarregandoMais(true);
    const json = await chamarBusca(
      resultado.nicho,
      resultado.cidade,
      resultado.proximaPagina,
    );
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
    toast.success(`+${novos.length} comércios sem site.`);
  }

  const semCreditos = creditos <= 0;
  const ocupado = buscando || carregandoMais;

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent>
          <form onSubmit={buscar} className="flex flex-col gap-4 md:flex-row md:items-end">
            <div className="flex flex-1 flex-col gap-2">
              <Label htmlFor="nicho">Nicho</Label>
              <Input
                id="nicho"
                name="nicho"
                list="sugestoes-nicho"
                placeholder="Ex.: Barbearia"
                minLength={2}
                maxLength={60}
                required
              />
              <datalist id="sugestoes-nicho">
                {SUGESTOES_DE_NICHO.map((sugestao) => (
                  <option key={sugestao} value={sugestao} />
                ))}
              </datalist>
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <Label htmlFor="cidade">Cidade ou bairro</Label>
              <Input
                id="cidade"
                name="cidade"
                placeholder="Ex.: Moema, São Paulo"
                minLength={2}
                maxLength={80}
                required
              />
            </div>
            <Button type="submit" disabled={ocupado || semCreditos} className="md:w-40">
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
          <p className="mt-3 text-sm text-muted-foreground">
            Cada busca analisa até 20 comércios e usa <strong>1 crédito</strong>.
            Você tem{" "}
            <Badge variant={semCreditos ? "destructive" : "secondary"}>
              {creditos} {creditos === 1 ? "crédito" : "créditos"}
            </Badge>
          </p>
          {erro && <p className="mt-3 text-sm text-destructive">{erro}</p>}
        </CardContent>
      </Card>

      {resultado && (
        <section className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">{resultado.leads.length}</strong> sem
            site de {resultado.totalAnalisados} comércios analisados para &quot;
            {resultado.nicho} em {resultado.cidade}&quot;.
          </p>

          {resultado.leads.length === 0 ? (
            <Card>
              <CardContent className="text-sm text-muted-foreground">
                Nenhum comércio sem site por enquanto.{" "}
                {resultado.proximaPagina
                  ? "Carregue mais resultados abaixo ou tente outro bairro."
                  : "Tente outro nicho ou um bairro diferente."}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {resultado.leads.map((lead) => (
                <CartaoLead key={lead.id} lead={lead} />
              ))}
            </div>
          )}

          {resultado.proximaPagina ? (
            <div className="flex flex-col items-center gap-1">
              <Button
                variant="outline"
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
            <p className="text-center text-xs text-muted-foreground">
              Fim dos resultados para esta busca. Tente um bairro vizinho para achar mais.
            </p>
          )}

          {/* Atribuição exigida pelos termos de uso do Google. */}
          <p className="text-right text-xs text-muted-foreground">Dados: Google Maps</p>
        </section>
      )}
    </div>
  );
}
