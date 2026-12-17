// Dados de um perfil do Instagram, lidos do print que o assinante envia.
// Pode ser usado no servidor e no navegador (não tem nada secreto aqui).

// O que fica guardado no cliente (coluna leads.perfil_instagram).
export type PerfilInstagram = {
  bio: string | null;
  servicos: string[];
  cor: string | null; // cor principal do perfil, ex.: "#d9467a"
};

// Tudo o que a IA devolve depois de ler o print.
export type LeituraDoPrint = PerfilInstagram & {
  arroba: string | null; // sem o "@"
  nome: string | null;
  profissao: string | null;
  local: string | null; // endereço, bairro ou cidade
  telefone: string | null;
  linkDaBio: string | null; // se for um site próprio, avisamos o assinante
};

// Limpa um texto: tira espaços das pontas, corta no máximo e vazio vira null.
function texto(valor: unknown, maximo: number) {
  return typeof valor === "string" ? valor.trim().slice(0, maximo) || null : null;
}

// Aceita "@nome", "nome" ou o link do perfil. Devolve só o nome, ou null.
export function limparArroba(valor: unknown) {
  const limpo = texto(valor, 200)
    ?.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .split(/[/?#]/)[0];
  return limpo && /^[a-z0-9._]{1,30}$/i.test(limpo) ? limpo.toLowerCase() : null;
}

// Confere os dados antes de guardar ou usar (nunca confia no que chega).
export function normalizarPerfil(valor: unknown): PerfilInstagram | null {
  if (!valor || typeof valor !== "object") return null;
  const dados = valor as Record<string, unknown>;
  const cor = texto(dados.cor, 7);
  return {
    bio: texto(dados.bio, 600),
    servicos: (Array.isArray(dados.servicos) ? dados.servicos : [])
      .map((s) => texto(s, 80))
      .filter((s): s is string => s !== null)
      .slice(0, 8),
    cor: cor && /^#[0-9a-f]{6}$/i.test(cor) ? cor.toLowerCase() : null,
  };
}

export function normalizarLeitura(valor: unknown): LeituraDoPrint {
  const dados = (valor && typeof valor === "object" ? valor : {}) as Record<string, unknown>;
  return {
    ...(normalizarPerfil(dados) ?? { bio: null, servicos: [], cor: null }),
    arroba: limparArroba(dados.arroba),
    nome: texto(dados.nome, 120),
    profissao: texto(dados.profissao, 120),
    local: texto(dados.local, 300),
    telefone: texto(dados.telefone, 40),
    linkDaBio: texto(dados.link_da_bio, 200),
  };
}

export const linkDoPerfil = (arroba: string) => `https://www.instagram.com/${arroba}/`;

// Link que abre a conversa (Direct) com o perfil. Null se não for do Instagram.
export function linkDirect(urlDoPerfil: string | null | undefined) {
  if (!urlDoPerfil || !/^https?:\/\/(www\.)?instagram\.com\//i.test(urlDoPerfil)) return null;
  const arroba = limparArroba(urlDoPerfil);
  return arroba ? `https://ig.me/m/${arroba}` : null;
}
