// Busca de comércios na Google Places API (New) — "Text Search".
// SÓ RODA NO SERVIDOR: usa a chave secreta GOOGLE_PLACES_API_KEY.
// Documentação: https://developers.google.com/maps/documentation/places/web-service/text-search
import "server-only";

const URL_TEXT_SEARCH = "https://places.googleapis.com/v1/places:searchText";

// "Field mask": lista dos campos que pedimos ao Google.
// O Google cobra pelo conjunto de campos, então pedimos só o necessário.
const CAMPOS = [
  "places.id",
  "places.displayName",
  "places.primaryTypeDisplayName",
  "places.nationalPhoneNumber",
  "places.internationalPhoneNumber",
  "places.formattedAddress",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.regularOpeningHours",
  "places.websiteUri",
  "places.googleMapsUri",
  "places.businessStatus",
  "nextPageToken",
].join(",");

// Cada página traz até 20 lugares. 3 páginas = até 60 lugares por busca
// (é o máximo que o Google permite). Cada página é cobrada pelo Google.
const MAX_PAGINAS = 3;

// Sites que NÃO contam como "site próprio" (redes sociais, cardápios etc.).
// Um comércio que só tem um desses links continua sendo um bom lead.
const LINKS_QUE_NAO_SAO_SITE: { dominio: string; nome: string }[] = [
  { dominio: "instagram.com", nome: "Instagram" },
  { dominio: "facebook.com", nome: "Facebook" },
  { dominio: "fb.com", nome: "Facebook" },
  { dominio: "linktr.ee", nome: "Linktree" },
  { dominio: "wa.me", nome: "WhatsApp" },
  { dominio: "whatsapp.com", nome: "WhatsApp" },
  { dominio: "tiktok.com", nome: "TikTok" },
  { dominio: "ifood.com.br", nome: "iFood" },
  { dominio: "bio.link", nome: "Bio.link" },
  { dominio: "beacons.ai", nome: "Beacons" },
  { dominio: "business.site", nome: "Site do Google (desativado)" },
];

// Formato (simplificado) de um lugar como o Google devolve.
type LugarGoogle = {
  id: string;
  displayName?: { text: string };
  primaryTypeDisplayName?: { text: string };
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  formattedAddress?: string;
  location?: { latitude: number; longitude: number };
  rating?: number;
  userRatingCount?: number;
  regularOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  websiteUri?: string;
  googleMapsUri?: string;
  businessStatus?: string;
};

// Formato do lead que o NexLead usa nas telas.
export type Lead = {
  id: string; // place_id do Google
  nome: string;
  categoria: string | null;
  telefone: string | null; // ex.: (11) 99999-9999
  whatsapp: string | null; // só números, ex.: 5511999999999 (null se não for celular)
  endereco: string | null;
  latitude: number | null;
  longitude: number | null;
  avaliacao: number | null; // 0 a 5 estrelas
  totalAvaliacoes: number;
  horarios: string[]; // ex.: "segunda-feira: 09:00–18:00"
  abertoAgora: boolean | null;
  linkMaps: string | null;
  redeSocial: { nome: string; url: string } | null; // link que o comércio usa no lugar de um site
};

// Erro com mensagem já pronta para mostrar ao usuário.
export class ErroGooglePlaces extends Error {}

// Descobre se o link do "site" é, na verdade, uma rede social.
function identificarRedeSocial(url: string) {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    const achado = LINKS_QUE_NAO_SAO_SITE.find(
      (item) => host === item.dominio || host.endsWith(`.${item.dominio}`),
    );
    return achado ? { nome: achado.nome, url } : null;
  } catch {
    return null;
  }
}

// Celular brasileiro: +55 + DDD (2 dígitos) + 9 + 8 dígitos = 13 dígitos.
function numeroWhatsapp(telefoneInternacional?: string) {
  if (!telefoneInternacional) return null;
  const digitos = telefoneInternacional.replace(/\D/g, "");
  const ehCelularBr =
    digitos.length === 13 && digitos.startsWith("55") && digitos[4] === "9";
  return ehCelularBr ? digitos : null;
}

function converterParaLead(lugar: LugarGoogle): Lead {
  return {
    id: lugar.id,
    nome: lugar.displayName?.text ?? "Sem nome",
    categoria: lugar.primaryTypeDisplayName?.text ?? null,
    telefone: lugar.nationalPhoneNumber ?? null,
    whatsapp: numeroWhatsapp(lugar.internationalPhoneNumber),
    endereco: lugar.formattedAddress ?? null,
    latitude: lugar.location?.latitude ?? null,
    longitude: lugar.location?.longitude ?? null,
    avaliacao: lugar.rating ?? null,
    totalAvaliacoes: lugar.userRatingCount ?? 0,
    horarios: lugar.regularOpeningHours?.weekdayDescriptions ?? [],
    abertoAgora: lugar.regularOpeningHours?.openNow ?? null,
    linkMaps: lugar.googleMapsUri ?? null,
    redeSocial: lugar.websiteUri ? identificarRedeSocial(lugar.websiteUri) : null,
  };
}

// Traduz os erros do Google para mensagens que o usuário entende.
function mensagemDeErro(status: number) {
  if (status === 400) return "A busca não foi aceita pelo Google. Revise o nicho e a cidade.";
  if (status === 401 || status === 403) {
    return "A chave do Google foi recusada. Confira a GOOGLE_PLACES_API_KEY e se a \"Places API (New)\" está ativada no Google Cloud.";
  }
  if (status === 429) return "Limite de buscas do Google atingido. Tente de novo em alguns minutos.";
  return "O Google não respondeu como esperado. Tente novamente em instantes.";
}

// Busca comércios do nicho na cidade e devolve SÓ os que não têm site próprio.
export async function buscarComerciosSemSite(nicho: string, cidade: string) {
  const chave = process.env.GOOGLE_PLACES_API_KEY;
  if (!chave) {
    throw new ErroGooglePlaces(
      "A busca ainda não está configurada: falta a GOOGLE_PLACES_API_KEY no .env.local.",
    );
  }

  const lugares: LugarGoogle[] = [];
  let tokenProximaPagina: string | undefined;

  for (let pagina = 0; pagina < MAX_PAGINAS; pagina++) {
    const resposta = await fetch(URL_TEXT_SEARCH, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": chave,
        "X-Goog-FieldMask": CAMPOS,
      },
      body: JSON.stringify({
        textQuery: `${nicho} em ${cidade}`,
        languageCode: "pt-BR", // horários e categorias em português
        regionCode: "BR",
        pageSize: 20,
        ...(tokenProximaPagina ? { pageToken: tokenProximaPagina } : {}),
      }),
      cache: "no-store",
    });

    if (!resposta.ok) {
      // Mostra o detalhe técnico só no terminal (útil para corrigir problemas).
      console.error("[Google Places] erro", resposta.status, await resposta.text());
      // Se a 1ª página já veio, devolvemos o que temos em vez de falhar tudo.
      if (pagina > 0) break;
      throw new ErroGooglePlaces(mensagemDeErro(resposta.status));
    }

    const dados: { places?: LugarGoogle[]; nextPageToken?: string } =
      await resposta.json();
    lugares.push(...(dados.places ?? []));

    tokenProximaPagina = dados.nextPageToken;
    if (!tokenProximaPagina) break; // não há mais páginas
  }

  // Remove repetidos, comércios fechados e quem já tem site próprio.
  const vistos = new Set<string>();
  const leads = lugares
    .filter((lugar) => {
      if (vistos.has(lugar.id)) return false;
      vistos.add(lugar.id);
      return true;
    })
    .filter((lugar) => !lugar.businessStatus || lugar.businessStatus === "OPERATIONAL")
    .filter((lugar) => !lugar.websiteUri || identificarRedeSocial(lugar.websiteUri))
    .map(converterParaLead);

  return { leads, totalAnalisados: vistos.size };
}
