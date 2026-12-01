"use client";

// Formulário de busca + lista de resultados.
import { useState } from "react";
import { Loader2, Search } from "lucide-react";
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

type Resultado = { leads: Lead[]; totalAnalisados: number; busca: string };

export function FormularioBusca({ creditosIniciais }: { creditosIniciais: number }) {
  const [creditos, setCreditos] = useState(creditosIniciais);
  const [buscando, setBuscando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  async function buscar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);

    const dados = new FormData(evento.currentTarget);
    const nicho = String(dados.get("nicho")).trim();
    const cidade = String(dados.get("cidade")).trim();

    setBuscando(true);
    try {
      const resposta = await fetch("/api/leads/buscar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nicho, cidade }),
      });
      const json = await resposta.json();

      if (!resposta.ok) {
        setErro(json.erro ?? "Algo deu errado na busca.");
        return;
      }

      setResultado({
        leads: json.leads,
        totalAnalisados: json.totalAnalisados,
        busca: `${nicho} em ${cidade}`,
      });
      setCreditos(json.creditosRestantes);
      toast.success(`${json.leads.length} comércios sem site encontrados.`);
    } catch {
      setErro("Sem conexão com o servidor. Confira se o site está rodando.");
    } finally {
      setBuscando(false);
    }
  }

  const semCreditos = creditos <= 0;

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
            <Button type="submit" disabled={buscando || semCreditos} className="md:w-40">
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
            Cada busca usa <strong>1 crédito</strong>. Você tem{" "}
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
            {resultado.busca}&quot;.
          </p>

          {resultado.leads.length === 0 ? (
            <Card>
              <CardContent className="text-sm text-muted-foreground">
                Todos os comércios encontrados já têm site. Tente outro nicho ou um
                bairro diferente.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {resultado.leads.map((lead) => (
                <CartaoLead key={lead.id} lead={lead} />
              ))}
            </div>
          )}

          {/* Atribuição exigida pelos termos de uso do Google. */}
          <p className="text-right text-xs text-muted-foreground">Dados: Google Maps</p>
        </section>
      )}
    </div>
  );
}
