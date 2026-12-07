"use client";

// Lista de usuários do painel do administrador: busca por nome/e-mail,
// filtro por plano e janela para editar plano e créditos.
import { useMemo, useState } from "react";
import { Loader2, Pencil, Search } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NOMES_DOS_PLANOS, PLANOS, type IdPlano } from "@/config/planos";
import { cn } from "@/lib/utils";
import { atualizarUsuario } from "./actions";

export type UsuarioAdmin = {
  id: string;
  nome: string | null;
  email: string | null;
  plano: IdPlano;
  creditos_busca: number;
  creditos_site: number;
  criado_em: string;
};

const CORES_DO_PLANO: Record<IdPlano, string> = {
  inativo: "bg-muted text-muted-foreground",
  mensal: "bg-primary/15 text-primary",
  vitalicio: "bg-violet-500/15 text-violet-400",
};

// Filtros por plano ("todos" + cada plano).
const FILTROS: { id: "todos" | IdPlano; texto: string }[] = [
  { id: "todos", texto: "Todos" },
  { id: "mensal", texto: "Mensal" },
  { id: "vitalicio", texto: "Vitalício" },
  { id: "inativo", texto: "Sem assinatura" },
];

export function TabelaUsuarios({ usuarios }: { usuarios: UsuarioAdmin[] }) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<"todos" | IdPlano>("todos");
  const [editando, setEditando] = useState<UsuarioAdmin | null>(null);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return usuarios.filter(
      (u) =>
        (filtro === "todos" || u.plano === filtro) &&
        (!termo || `${u.nome ?? ""} ${u.email ?? ""}`.toLowerCase().includes(termo)),
    );
  }, [usuarios, busca, filtro]);

  return (
    <section className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-bold">Usuários ({visiveis.length})</h2>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome ou e-mail"
            className="pl-9"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTROS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFiltro(f.id)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              filtro === f.id
                ? "border-primary/40 bg-primary/15 text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {f.texto}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-muted-foreground">
              <th className="py-2 pr-3 font-medium">Usuário</th>
              <th className="py-2 pr-3 font-medium">Plano</th>
              <th className="py-2 pr-3 text-center font-medium">Buscas</th>
              <th className="py-2 pr-3 text-center font-medium">Sites</th>
              <th className="py-2 pr-3 font-medium">Cadastro</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {visiveis.map((u) => (
              <tr key={u.id}>
                <td className="max-w-[260px] py-2.5 pr-3">
                  <p className="truncate font-medium">{u.nome || "(sem nome)"}</p>
                  <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                </td>
                <td className="py-2.5 pr-3">
                  <Badge className={CORES_DO_PLANO[u.plano]}>{NOMES_DOS_PLANOS[u.plano] ?? u.plano}</Badge>
                </td>
                <td className="py-2.5 pr-3 text-center font-semibold">{u.creditos_busca}</td>
                <td className="py-2.5 pr-3 text-center font-semibold">{u.creditos_site}</td>
                <td className="py-2.5 pr-3 text-muted-foreground">
                  {new Date(u.criado_em).toLocaleDateString("pt-BR")}
                </td>
                <td className="py-2.5 text-right">
                  <Button variant="ghost" size="sm" onClick={() => setEditando(u)}>
                    <Pencil /> Editar
                  </Button>
                </td>
              </tr>
            ))}
            {visiveis.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground">
                  Nenhum usuário encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editando && (
        <JanelaEditar key={editando.id} usuario={editando} aoFechar={() => setEditando(null)} />
      )}
    </section>
  );
}

// Janela para mudar plano e créditos de um usuário.
function JanelaEditar({ usuario, aoFechar }: { usuario: UsuarioAdmin; aoFechar: () => void }) {
  const [plano, setPlano] = useState<IdPlano>(usuario.plano);
  const [busca, setBusca] = useState(String(usuario.creditos_busca));
  const [site, setSite] = useState(String(usuario.creditos_site));
  const [salvando, setSalvando] = useState(false);

  // Preenche os créditos de um mês inteiro do plano escolhido.
  function recarregarDoPlano() {
    const dados = PLANOS.find((p) => p.id === plano);
    setBusca(String(dados?.creditosBuscaPorMes ?? 0));
    setSite(String(dados?.creditosSitePorMes ?? 0));
  }

  async function salvar() {
    setSalvando(true);
    const resposta = await atualizarUsuario(usuario.id, {
      plano,
      creditosBusca: Number(busca),
      creditosSite: Number(site),
    });
    setSalvando(false);
    if (!resposta.ok) {
      toast.error(resposta.erro);
      return;
    }
    toast.success("Usuário atualizado!");
    aoFechar();
  }

  return (
    <Dialog open onOpenChange={(aberto) => !aberto && aoFechar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar usuário</DialogTitle>
          <DialogDescription>
            {usuario.nome || "(sem nome)"} · {usuario.email}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="plano">Plano</Label>
            <select
              id="plano"
              value={plano}
              onChange={(e) => setPlano(e.target.value as IdPlano)}
              className="h-9 rounded-md border bg-background px-3 text-sm"
            >
              {(Object.keys(NOMES_DOS_PLANOS) as IdPlano[]).map((id) => (
                <option key={id} value={id}>
                  {NOMES_DOS_PLANOS[id]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="creditos-busca">Créditos de busca</Label>
              <Input
                id="creditos-busca"
                type="number"
                min={0}
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="creditos-site">Créditos de site</Label>
              <Input
                id="creditos-site"
                type="number"
                min={0}
                value={site}
                onChange={(e) => setSite(e.target.value)}
              />
            </div>
          </div>

          {plano !== "inativo" && (
            <Button type="button" variant="outline" size="sm" onClick={recarregarDoPlano}>
              Preencher com os créditos de 1 mês do plano {NOMES_DOS_PLANOS[plano]}
            </Button>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button onClick={salvar} disabled={salvando}>
            {salvando && <Loader2 className="animate-spin" />} Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
