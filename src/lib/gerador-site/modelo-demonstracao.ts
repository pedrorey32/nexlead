// Gerador de site "de demonstração": monta um site completo a partir de um
// modelo pronto, usando os dados reais do comércio. Não usa IA.
// Serve para testar o NexLead enquanto a chave da Anthropic não está configurada.
//
// Regra importante: só mostramos dados que vieram do comércio. Nada de
// inventar depoimentos, preços ou avaliações.
import { infoDoNicho, type DadosComercio } from "./dados";

// Protege o texto para ser colocado dentro do HTML (evita quebrar a página
// se o nome do comércio tiver "<", "&", aspas etc.).
function esc(texto: string | number | null | undefined) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Só aceita links http/https (evita links perigosos como "javascript:").
function linkSeguro(url: string | null) {
  return url && /^https?:\/\//i.test(url) ? url : null;
}

export function gerarSiteDemonstracao(dados: DadosComercio): string {
  const nicho = infoDoNicho(dados.categoria);
  const nome = esc(dados.nome);
  const categoria = esc(dados.categoria ?? "");

  const linkWhats = dados.whatsapp
    ? `https://wa.me/${dados.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
        `Olá! Vi o site do ${dados.nome} e gostaria de mais informações.`,
      )}`
    : null;
  const linkTelefone = dados.telefone ? `tel:${dados.telefone.replace(/[^\d+]/g, "")}` : null;
  const linkContato = linkWhats ?? linkTelefone;
  const textoContato = linkWhats ? "Chamar no WhatsApp" : "Ligar agora";
  const linkMaps = linkSeguro(dados.linkMaps);
  const redeSocial = linkSeguro(dados.redeSocialUrl);

  // Mapa do Google (não precisa de chave para este formato de incorporação).
  const buscaMapa = encodeURIComponent([dados.nome, dados.endereco].filter(Boolean).join(", "));
  const mapa = dados.endereco
    ? `<iframe title="Mapa" loading="lazy" src="https://maps.google.com/maps?q=${buscaMapa}&output=embed"></iframe>`
    : "";

  const estrelas =
    dados.avaliacao !== null
      ? `<div class="nota"><span class="estrelas">${"★".repeat(Math.round(dados.avaliacao))}${"☆".repeat(
          5 - Math.round(dados.avaliacao),
        )}</span> <strong>${esc(dados.avaliacao.toFixed(1).replace(".", ","))}</strong> no Google${
          dados.totalAvaliacoes > 0 ? ` · ${esc(dados.totalAvaliacoes)} avaliações` : ""
        }</div>`
      : "";

  const servicos = nicho.servicos
    .map(
      (s) => `<article class="cartao"><h3>${esc(s.nome)}</h3><p>${esc(s.descricao)}</p></article>`,
    )
    .join("");

  const horarios = dados.horarios.length
    ? `<ul class="horarios">${dados.horarios
        .map((linha) => {
          const [dia, ...resto] = linha.split(": ");
          return `<li><span>${esc(dia)}</span><strong>${esc(resto.join(": ") || "")}</strong></li>`;
        })
        .join("")}</ul>`
    : `<p class="suave">Consulte nossos horários pelo ${linkWhats ? "WhatsApp" : "telefone"}.</p>`;

  const botaoContato = linkContato
    ? `<a class="botao" href="${esc(linkContato)}" target="_blank" rel="noopener">${textoContato}</a>`
    : "";

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${nome}${categoria ? ` | ${categoria}` : ""}</title>
<meta name="description" content="${nome}${categoria ? ` - ${categoria}` : ""}${dados.endereco ? ` em ${esc(dados.endereco)}` : ""}. ${esc(nicho.frase)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;800&display=swap" rel="stylesheet">
<style>
  :root { --cor: ${nicho.corPrincipal}; --escuro: ${nicho.corEscura}; --texto: #1c1f26; --suave: #5f6673; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { font-family: "Poppins", system-ui, sans-serif; color: var(--texto); background: #fafaf8; line-height: 1.6; }
  a { color: inherit; }
  .container { width: min(1100px, 92%); margin: 0 auto; }
  header.topo { position: sticky; top: 0; z-index: 10; background: color-mix(in srgb, var(--escuro) 92%, transparent); backdrop-filter: blur(8px); }
  header.topo .container { display: flex; align-items: center; justify-content: space-between; height: 64px; }
  .marca { color: #fff; font-weight: 800; font-size: 1.1rem; text-decoration: none; }
  .marca span { color: var(--cor); }
  nav a { color: #ffffffcc; text-decoration: none; margin-left: 22px; font-size: .92rem; }
  nav a:hover { color: #fff; }
  .hero { background: radial-gradient(circle at 80% 0%, color-mix(in srgb, var(--cor) 45%, transparent), transparent 55%), var(--escuro); color: #fff; padding: 90px 0 110px; }
  .hero .emoji { font-size: 3rem; }
  .hero .etiqueta { display: inline-block; margin-top: 18px; padding: 6px 14px; border-radius: 999px; background: #ffffff1a; font-size: .85rem; }
  .hero h1 { font-size: clamp(2.2rem, 6vw, 3.8rem); line-height: 1.1; margin: 14px 0; font-weight: 800; }
  .hero p.frase { font-size: 1.2rem; color: #ffffffcc; max-width: 560px; }
  .nota { margin-top: 18px; color: #ffffffdd; }
  .estrelas { color: #ffc94a; letter-spacing: 2px; }
  .acoes { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 30px; }
  .botao { display: inline-block; background: var(--cor); color: #fff; padding: 14px 26px; border-radius: 12px; font-weight: 600; text-decoration: none; box-shadow: 0 10px 30px color-mix(in srgb, var(--cor) 40%, transparent); transition: transform .2s; }
  .botao:hover { transform: translateY(-2px); }
  .botao.contorno { background: transparent; border: 2px solid #ffffff55; box-shadow: none; }
  section { padding: 80px 0; }
  h2 { font-size: clamp(1.6rem, 4vw, 2.3rem); font-weight: 800; margin-bottom: 10px; }
  .suave { color: var(--suave); }
  .grade { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 18px; margin-top: 34px; }
  .cartao { background: #fff; border: 1px solid #eceae4; border-radius: 18px; padding: 26px; transition: transform .2s, box-shadow .2s; }
  .cartao:hover { transform: translateY(-4px); box-shadow: 0 16px 40px #0000000f; }
  .cartao h3 { font-size: 1.1rem; margin-bottom: 6px; }
  .cartao h3::before { content: ""; display: block; width: 36px; height: 4px; border-radius: 4px; background: var(--cor); margin-bottom: 14px; }
  .cartao p { color: var(--suave); font-size: .95rem; }
  .duas-colunas { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 34px; margin-top: 34px; }
  .horarios { list-style: none; background: #fff; border: 1px solid #eceae4; border-radius: 18px; padding: 10px 24px; }
  .horarios li { display: flex; justify-content: space-between; gap: 12px; padding: 12px 0; border-bottom: 1px solid #f1efe9; text-transform: capitalize; }
  .horarios li:last-child { border-bottom: 0; }
  .info p { margin-bottom: 12px; }
  .info strong { display: block; font-size: .8rem; text-transform: uppercase; letter-spacing: .08em; color: var(--suave); }
  iframe { width: 100%; height: 320px; border: 0; border-radius: 18px; margin-top: 18px; }
  .chamada { background: var(--escuro); color: #fff; border-radius: 28px; padding: 60px 30px; text-align: center; }
  .chamada p { color: #ffffffcc; margin: 10px 0 28px; }
  footer { padding: 34px 0; text-align: center; color: var(--suave); font-size: .9rem; }
  .flutuante { position: fixed; right: 20px; bottom: 20px; z-index: 20; width: 60px; height: 60px; border-radius: 50%; background: #25d366; color: #fff; display: grid; place-items: center; font-size: 1.7rem; text-decoration: none; box-shadow: 0 10px 30px #25d36666; }
  @media (max-width: 640px) { nav { display: none; } .hero { padding: 60px 0 80px; } section { padding: 60px 0; } }
</style>
</head>
<body>
<header class="topo">
  <div class="container">
    <a class="marca" href="#inicio">${nicho.emoji} ${nome}</a>
    <nav><a href="#servicos">Serviços</a><a href="#horarios">Horários</a><a href="#contato">Contato</a></nav>
  </div>
</header>

<section class="hero" id="inicio">
  <div class="container">
    <div class="emoji">${nicho.emoji}</div>
    ${categoria ? `<span class="etiqueta">${categoria}</span>` : ""}
    <h1>${nome}</h1>
    <p class="frase">${esc(nicho.frase)}</p>
    ${estrelas}
    <div class="acoes">
      ${botaoContato}
      <a class="botao contorno" href="#servicos">Ver serviços</a>
    </div>
  </div>
</section>

<section id="servicos">
  <div class="container">
    <h2>Nossos serviços</h2>
    <p class="suave">Conheça o que preparamos para você.</p>
    <div class="grade">${servicos}</div>
  </div>
</section>

<section id="horarios" style="background:#f3f2ee">
  <div class="container">
    <h2>Horários e localização</h2>
    <div class="duas-colunas">
      <div>${horarios}</div>
      <div class="info" id="contato">
        ${dados.endereco ? `<p><strong>Endereço</strong>${esc(dados.endereco)}</p>` : ""}
        ${dados.telefone ? `<p><strong>Telefone</strong><a href="${esc(linkTelefone)}">${esc(dados.telefone)}</a></p>` : ""}
        ${redeSocial ? `<p><strong>${esc(dados.redeSocialNome ?? "Rede social")}</strong><a href="${esc(redeSocial)}" target="_blank" rel="noopener">Siga a gente</a></p>` : ""}
        ${linkMaps ? `<p><a href="${esc(linkMaps)}" target="_blank" rel="noopener">Ver rotas no Google Maps →</a></p>` : ""}
        ${mapa}
      </div>
    </div>
  </div>
</section>

<section>
  <div class="container">
    <div class="chamada">
      <h2>Vamos conversar?</h2>
      <p>Tire suas dúvidas, peça um orçamento ou agende seu horário.</p>
      ${botaoContato}
    </div>
  </div>
</section>

<footer>© ${new Date().getFullYear()} ${nome}. Todos os direitos reservados.</footer>
${linkWhats ? `<a class="flutuante" href="${esc(linkWhats)}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">💬</a>` : ""}
</body>
</html>`;
}
