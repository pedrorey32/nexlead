"use client";

// Calculadora "Quanto você pode ganhar" da página de vendas.
// A pessoa escolhe quantos sites vende por mês, o preço e a manutenção mensal,
// e vê o resultado na hora. É só uma simulação (deixamos isso claro na tela).
import { useState } from "react";
import { PLANOS } from "@/config/planos";

// Preço do plano Mensal em número (ex.: "R$ 97" -> 97), para o "se paga com...".
const PRECO_PLANO =
  Number(PLANOS.find((p) => p.id === "mensal")?.preco.replace(/\D/g, "")) || 97;

const reais = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

// Controle deslizante com título e valor.
function Controle({
  titulo,
  valor,
  textoValor,
  min,
  max,
  passo,
  aoMudar,
}: {
  titulo: string;
  valor: number;
  textoValor: string;
  min: number;
  max: number;
  passo: number;
  aoMudar: (valor: number) => void;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="flex items-baseline justify-between gap-4 text-sm">
        <span className="font-medium">{titulo}</span>
        <span className="text-lg font-extrabold text-primary">{textoValor}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={passo}
        value={valor}
        onChange={(e) => aoMudar(Number(e.target.value))}
        className="w-full cursor-pointer accent-[var(--color-primary)]"
      />
    </label>
  );
}

export function CalculadoraGanhos() {
  const [sitesPorMes, setSitesPorMes] = useState(4);
  const [preco, setPreco] = useState(600);
  const [manutencao, setManutencao] = useState(80);

  // Cálculos:
  // - por mês: sites vendidos x preço
  // - manutenção: cada cliente novo paga todo mês, então ela vai somando
  //   (mês 1: 4 clientes, mês 2: 8 clientes, ... mês 12: 48 clientes)
  const vendasNoMes = sitesPorMes * preco;
  const clientesEm12Meses = sitesPorMes * 12;
  const rendaRecorrenteMes12 = clientesEm12Meses * manutencao;
  const totalManutencao12Meses = sitesPorMes * manutencao * ((12 * 13) / 2); // 1+2+...+12
  const total12Meses = vendasNoMes * 12 + totalManutencao12Meses;
  const vendasParaPagarPlano = Math.max(1, Math.ceil(PRECO_PLANO / Math.max(preco, 1)));

  return (
    <div className="grid gap-6 rounded-3xl border bg-card p-6 sm:p-8 lg:grid-cols-2 lg:gap-10">
      {/* Controles */}
      <div className="flex flex-col gap-6">
        <Controle
          titulo="Sites vendidos por mês"
          valor={sitesPorMes}
          textoValor={`${sitesPorMes} ${sitesPorMes === 1 ? "site" : "sites"}`}
          min={1}
          max={20}
          passo={1}
          aoMudar={setSitesPorMes}
        />
        <Controle
          titulo="Preço médio de cada site"
          valor={preco}
          textoValor={reais(preco)}
          min={200}
          max={2000}
          passo={50}
          aoMudar={setPreco}
        />
        <Controle
          titulo="Manutenção mensal por cliente"
          valor={manutencao}
          textoValor={manutencao === 0 ? "Não cobro" : `${reais(manutencao)}/mês`}
          min={0}
          max={200}
          passo={10}
          aoMudar={setManutencao}
        />
        <p className="text-xs text-muted-foreground">
          Simulação apenas ilustrativa. O resultado depende do seu trabalho, da sua cidade e dos
          preços que você praticar.
        </p>
      </div>

      {/* Resultado */}
      <div className="flex flex-col justify-center gap-4 rounded-2xl bg-primary/10 p-6 ring-1 ring-primary/25">
        <div>
          <p className="text-sm text-muted-foreground">Você fatura por mês com vendas</p>
          <p className="text-4xl font-extrabold tracking-tight">{reais(vendasNoMes)}</p>
        </div>
        {manutencao > 0 && (
          <div>
            <p className="text-sm text-muted-foreground">
              Renda mensal com manutenção depois de 12 meses ({clientesEm12Meses} clientes)
            </p>
            <p className="text-2xl font-extrabold tracking-tight text-success">
              + {reais(rendaRecorrenteMes12)}/mês
            </p>
          </div>
        )}
        <div className="border-t border-primary/20 pt-4">
          <p className="text-sm text-muted-foreground">Total em 12 meses</p>
          <p className="text-3xl font-extrabold tracking-tight text-primary">{reais(total12Meses)}</p>
        </div>
        <p className="rounded-xl bg-background/60 px-4 py-3 text-sm">
          💡 O plano Mensal ({reais(PRECO_PLANO)}) se paga com{" "}
          <strong>
            {vendasParaPagarPlano} {vendasParaPagarPlano === 1 ? "site vendido" : "sites vendidos"}
          </strong>
          .
        </p>
      </div>
    </div>
  );
}
