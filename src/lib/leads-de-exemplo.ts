// MODO DE DEMONSTRAÇÃO da busca.
// Enquanto a GOOGLE_PLACES_API_KEY não está no .env.local, a busca (só no
// "npm run dev") devolve estes comércios FICTÍCIOS para você testar as telas.
// - Não gasta créditos e não chama o Google.
// - Os telefones usam o DDD "00", que não existe: o botão de WhatsApp abre,
//   mas nunca manda mensagem para uma pessoa de verdade.
// - Desliga sozinho quando a chave do Google é cadastrada.
import "server-only";
import type { Lead } from "./google-places";

// Só liga em desenvolvimento e quando não há chave do Google.
export function modoDemonstracaoAtivo() {
  return process.env.NODE_ENV === "development" && !process.env.GOOGLE_PLACES_API_KEY;
}

const NOMES = [
  "Exemplo Central",
  "Exemplo do Bairro",
  "Exemplo Premium",
  "Exemplo & Cia",
  "Exemplo Express",
  "Exemplo Família",
  "Exemplo da Praça",
  "Exemplo Top",
  "Exemplo Popular",
  "Exemplo Arte",
  "Exemplo Show",
  "Exemplo Mais",
];

const HORARIOS = [
  "segunda-feira: 09:00–19:00",
  "terça-feira: 09:00–19:00",
  "quarta-feira: 09:00–19:00",
  "quinta-feira: 09:00–19:00",
  "sexta-feira: 09:00–20:00",
  "sábado: 08:00–14:00",
  "domingo: Fechado",
];

// Devolve 6 comércios fictícios por "página" (2 páginas no total).
export function buscarLeadsDeExemplo(nicho: string, cidade: string, tokenPagina?: string) {
  const pagina = tokenPagina === "exemplo-pagina-2" ? 2 : 1;
  const inicio = (pagina - 1) * 6;

  const leads: Lead[] = NOMES.slice(inicio, inicio + 6).map((sufixo, i) => {
    const n = inicio + i + 1;
    const ehCelular = n % 3 !== 0; // 2 de cada 3 têm celular
    const final = String(n).padStart(4, "0");
    return {
      id: `exemplo-${nicho.toLowerCase().replace(/\s+/g, "-")}-${n}`,
      nome: `${nicho} ${sufixo}`,
      categoria: nicho,
      telefone: ehCelular ? `(00) 90000-${final}` : `(00) 3000-${final}`,
      whatsapp: ehCelular ? `5500900${final.padStart(6, "0")}` : null,
      endereco: `Rua de Exemplo, ${100 + n * 10} - ${cidade}`,
      latitude: null,
      longitude: null,
      avaliacao: [4.9, 4.7, 4.2, 4.8, 3.9, 4.6][i] ?? 4.5,
      totalAvaliacoes: [152, 87, 23, 64, 9, 41][i] ?? 10,
      horarios: HORARIOS,
      abertoAgora: n % 2 === 1,
      linkMaps: null,
      redeSocial: n % 4 === 0 ? { nome: "Instagram", url: "https://www.instagram.com/" } : null,
    };
  });

  return {
    leads,
    totalAnalisados: 20,
    proximaPagina: pagina === 1 ? "exemplo-pagina-2" : null,
  };
}
