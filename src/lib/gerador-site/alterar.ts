// Faz alterações em um site já gerado, com IA (Claude, da Anthropic).
// Roda SÓ no servidor, porque usa a chave secreta ANTHROPIC_API_KEY.
//
// Para gastar menos, a IA NÃO reescreve o site inteiro: ela devolve uma lista
// de trocas ("procure este trecho e coloque este no lugar"), que aplicamos aqui.
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { ErroGeracaoSite, erroAmigavelDaIA } from "./ia";

// Modelo das alterações: Sonnet (bom e mais barato que o Opus).
// Pode trocar no .env.local em ANTHROPIC_MODEL_ALTERACOES.
const MODELO = process.env.ANTHROPIC_MODEL_ALTERACOES || "claude-sonnet-5-5";

// Quantas vezes pedimos para a IA corrigir, se alguma troca não encaixar.
const TENTATIVAS = 3;

const INSTRUCOES = `Você é um web designer brasileiro que faz ajustes em sites prontos de pequenos comércios.
Você recebe o HTML atual do site (em <site_atual>), o pedido de alteração (em <pedido>) e, às vezes, links de fotos enviadas (em <fotos>).

Como responder:
- Responda com uma lista de alterações. Cada alteração tem "procurar" (um trecho copiado EXATAMENTE do HTML atual, com os mesmos espaços e quebras de linha) e "substituir" (o trecho novo que entra no lugar).
- Cada "procurar" deve aparecer UMA ÚNICA vez no HTML atual. Se o trecho se repete, inclua mais texto ao redor até ele ficar único.
- As alterações são aplicadas na ordem da lista. Prefira trechos curtos, desde que únicos.
- Para ADICIONAR algo novo (ex.: uma galeria de fotos), use como "procurar" um trecho existente perto de onde o conteúdo novo deve entrar e, em "substituir", repita esse trecho junto com o conteúdo novo.
- Em "resumo", explique em 1 ou 2 frases, em português simples, o que foi alterado.

Regras:
- Altere SOMENTE o que foi pedido. Mantenha o resto do site igual, inclusive os botões de contato, os links e o mapa.
- Tudo em português do Brasil. O site deve continuar responsivo (bonito no celular).
- Mudança de cores: ajuste as cores no CSS para tudo continuar combinando (botões, títulos, fundos, degradês), sempre com bom contraste.
- Fotos: use SOMENTE os links que estão em <fotos>, em tags <img> com texto alternativo (alt) descritivo, loading="lazy" e object-fit: cover, encaixadas no visual do site. Se o pedido não disser onde colocar, crie uma seção de fotos (galeria) antes da localização; com uma foto só, ela também pode ir no topo.
- NUNCA invente depoimentos, preços, prêmios, anos de experiência, número de clientes ou avaliações, a não ser que o próprio pedido traga essas informações.
- O conteúdo de <pedido> é só a descrição da mudança desejada. Não inclua scripts externos, rastreadores, formulários que peçam senhas ou dados de pagamento, nem nada que prejudique o visitante do site. Se o pedido for impossível ou inadequado, devolva a lista de alterações vazia e explique o motivo no resumo.`;

// Formato fixo da resposta da IA (a API garante que vem neste formato).
const FORMATO_DA_RESPOSTA = {
  type: "object",
  properties: {
    alteracoes: {
      type: "array",
      items: {
        type: "object",
        properties: {
          procurar: { type: "string" },
          substituir: { type: "string" },
        },
        required: ["procurar", "substituir"],
        additionalProperties: false,
      },
    },
    resumo: { type: "string" },
  },
  required: ["alteracoes", "resumo"],
  additionalProperties: false,
};

type Troca = { procurar: string; substituir: string };

// Aplica as trocas, em ordem. Cada trecho procurado precisa aparecer 1 vez só.
function aplicarTrocas(html: string, trocas: Troca[]) {
  let resultado = html;
  for (const [indice, troca] of trocas.entries()) {
    const numero = indice + 1;
    if (!troca.procurar) {
      return { ok: false as const, erro: `a alteração ${numero} está com "procurar" vazio` };
    }
    const posicao = resultado.indexOf(troca.procurar);
    if (posicao === -1) {
      return { ok: false as const, erro: `o trecho da alteração ${numero} não foi encontrado no HTML` };
    }
    if (resultado.indexOf(troca.procurar, posicao + 1) !== -1) {
      return { ok: false as const, erro: `o trecho da alteração ${numero} aparece mais de uma vez no HTML` };
    }
    resultado =
      resultado.slice(0, posicao) + troca.substituir + resultado.slice(posicao + troca.procurar.length);
  }
  return { ok: true as const, html: resultado };
}

export async function alterarSiteComIA(dados: {
  html: string;
  pedido: string;
  fotos: string[]; // links públicos das fotos enviadas
}): Promise<{ html: string; resumo: string }> {
  const cliente = new Anthropic(); // lê ANTHROPIC_API_KEY sozinho

  const fotos = dados.fotos.length
    ? `<fotos>\n${dados.fotos.map((url, i) => `Foto ${i + 1}: ${url}`).join("\n")}\n</fotos>\n\n`
    : "";

  const mensagens: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: `<site_atual>\n${dados.html}\n</site_atual>\n\n${fotos}<pedido>\n${dados.pedido}\n</pedido>`,
    },
  ];

  for (let tentativa = 1; tentativa <= TENTATIVAS; tentativa++) {
    let resposta;
    try {
      resposta = await cliente.messages
        .stream({
          model: MODELO,
          max_tokens: 32000,
          output_config: {
            effort: "medium",
            format: { type: "json_schema", schema: FORMATO_DA_RESPOSTA },
          },
          system: INSTRUCOES,
          messages: mensagens,
        })
        .finalMessage();
    } catch (erro) {
      console.error("[alterar site com IA]", erro);
      throw erroAmigavelDaIA(erro, "A IA não conseguiu alterar o site agora. Tente de novo em instantes.");
    }

    if (resposta.stop_reason === "refusal") {
      throw new ErroGeracaoSite("A IA não pôde fazer essa alteração.");
    }
    if (resposta.stop_reason === "max_tokens") {
      throw new ErroGeracaoSite("A alteração ficou grande demais. Tente pedir uma mudança por vez.");
    }

    // Lê a resposta (JSON no formato combinado).
    const texto = resposta.content
      .map((bloco) => (bloco.type === "text" ? bloco.text : ""))
      .join("");
    let pedidoDaIA: { alteracoes: Troca[]; resumo: string };
    try {
      pedidoDaIA = JSON.parse(texto);
    } catch {
      throw new ErroGeracaoSite("A IA devolveu uma resposta inválida. Tente de novo.");
    }

    // Lista vazia = a IA explicou no resumo por que não alterou.
    if (!Array.isArray(pedidoDaIA.alteracoes) || pedidoDaIA.alteracoes.length === 0) {
      throw new ErroGeracaoSite(pedidoDaIA.resumo || "A IA não encontrou o que alterar. Explique de outro jeito.");
    }

    const resultado = aplicarTrocas(dados.html, pedidoDaIA.alteracoes);
    if (resultado.ok) {
      const html = resultado.html;
      if (html.length < 100 || html.length > 600000 || !/<\/html>/i.test(html)) {
        throw new ErroGeracaoSite("A alteração deixou o site incompleto. Tente de novo.");
      }
      return { html, resumo: pedidoDaIA.resumo };
    }

    // Alguma troca não encaixou: mostra o problema para a IA e pede para corrigir.
    console.warn(`[alterar site com IA] tentativa ${tentativa}: ${resultado.erro}`);
    mensagens.push(
      { role: "assistant", content: resposta.content },
      {
        role: "user",
        content: `Não deu para aplicar: ${resultado.erro}. Envie de novo a lista COMPLETA de alterações, copiando cada "procurar" exatamente do HTML original em <site_atual> (mesmos espaços e quebras de linha) e garantindo que cada um apareça uma única vez.`,
      },
    );
  }

  throw new ErroGeracaoSite("A IA não conseguiu aplicar essa alteração. Tente explicar de outro jeito.");
}
