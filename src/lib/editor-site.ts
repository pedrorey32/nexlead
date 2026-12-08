// Editor visual dos sites gerados (edição MANUAL, sem IA).
//
// Como funciona: quando o usuário clica em "Editar site", o HTML do site é
// aberto na pré-visualização com um pequeno script extra (abaixo). Esse script
// deixa o site editável (clicar e digitar nos textos), lista as cores, troca
// fotos e, ao salvar, devolve o HTML limpo (sem o script do editor).
//
// A pré-visualização continua isolada do NexLead (<iframe sandbox> sem
// "allow-same-origin"): o NexLead e o site só conversam por mensagens
// (postMessage), e cada lado confere quem enviou a mensagem.

// Tudo que o editor coloca no site leva esta marca, e é removido ao salvar.
const MARCA = "data-nexlead-editor";

// Script que roda DENTRO do site durante a edição.
const SCRIPT_DO_EDITOR = `
(function () {
  var pai = window.parent;
  function enviar(mensagem) { pai.postMessage(mensagem, "*"); }

  // 1) Deixa o site inteiro editável (clicar e digitar). Links não abrem.
  document.designMode = "on";

  // 2) Fotos: cada <img> ganha um número, para o NexLead saber qual trocar.
  var contador = 0;
  function marcarImagens() {
    document.querySelectorAll("img").forEach(function (img) {
      if (!img.getAttribute("data-nexlead-img")) img.setAttribute("data-nexlead-img", String(++contador));
    });
  }

  // 3) Cores: procura cores no formato #rrggbb / #rgb no CSS do site.
  var HEX = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g;
  function seisDigitos(cor) {
    cor = cor.toLowerCase();
    return cor.length === 4 ? "#" + cor[1] + cor[1] + cor[2] + cor[2] + cor[3] + cor[3] : cor;
  }
  function lugaresComCor() {
    var lista = [];
    document.querySelectorAll("style:not([${MARCA}])").forEach(function (estilo) {
      lista.push({ ler: function () { return estilo.textContent || ""; }, gravar: function (t) { estilo.textContent = t; } });
    });
    document.querySelectorAll("[style]").forEach(function (el) {
      lista.push({ ler: function () { return el.getAttribute("style") || ""; }, gravar: function (t) { el.setAttribute("style", t); } });
    });
    return lista;
  }
  function enviarCores() {
    var contagem = {};
    lugaresComCor().forEach(function (lugar) {
      (lugar.ler().match(HEX) || []).forEach(function (cor) {
        cor = seisDigitos(cor);
        contagem[cor] = (contagem[cor] || 0) + 1;
      });
    });
    var cores = Object.keys(contagem).sort(function (a, b) { return contagem[b] - contagem[a]; }).slice(0, 10);
    enviar({ nexlead: "cores", cores: cores });
  }
  function trocarCor(de, para) {
    lugaresComCor().forEach(function (lugar) {
      var texto = lugar.ler();
      var novo = texto.replace(HEX, function (cor) { return seisDigitos(cor) === de ? para : cor; });
      if (novo !== texto) lugar.gravar(novo);
    });
  }

  // 4) Inserir uma foto nova onde está o cursor (ou antes do rodapé).
  function inserirImagem(url) {
    var img = document.createElement("img");
    img.src = url;
    img.alt = "Foto do estabelecimento";
    img.loading = "lazy";
    img.setAttribute("style", "display:block;max-width:100%;height:auto;margin:16px auto;border-radius:12px;");
    var selecao = document.getSelection();
    if (selecao && selecao.rangeCount && document.body.contains(selecao.anchorNode)) {
      var faixa = selecao.getRangeAt(0);
      faixa.collapse(false);
      faixa.insertNode(img);
    } else {
      var rodape = document.querySelector("footer");
      if (rodape && rodape.parentNode) rodape.parentNode.insertBefore(img, rodape);
      else document.body.appendChild(img);
    }
    marcarImagens();
    img.scrollIntoView({ block: "center" });
  }

  // 5) HTML final, sem nada do editor.
  function htmlLimpo() {
    var copia = document.documentElement.cloneNode(true);
    copia.querySelectorAll("[${MARCA}]").forEach(function (el) { el.remove(); });
    copia.querySelectorAll("[data-nexlead-img]").forEach(function (el) { el.removeAttribute("data-nexlead-img"); });
    return "<!DOCTYPE html>\\n" + copia.outerHTML;
  }

  // Clicou numa foto: avisa o NexLead (ele abre a escolha de arquivo).
  document.addEventListener("click", function (evento) {
    var alvo = evento.target;
    if (alvo && alvo.tagName === "IMG") {
      evento.preventDefault();
      enviar({ nexlead: "imagem-clicada", id: alvo.getAttribute("data-nexlead-img") });
    }
  }, true);

  // Digitou algo: avisa que há mudanças não salvas.
  document.addEventListener("input", function () { enviar({ nexlead: "mudou" }); });

  // Pedidos do NexLead (só aceita mensagens da janela do NexLead).
  window.addEventListener("message", function (evento) {
    if (evento.source !== pai) return;
    var dados = evento.data || {};
    if (dados.nexlead === "trocar-cor") trocarCor(dados.de, dados.para);
    if (dados.nexlead === "inserir-imagem") inserirImagem(dados.url);
    if (dados.nexlead === "trocar-imagem") {
      var img = document.querySelector('img[data-nexlead-img="' + dados.id + '"]');
      if (img) { img.src = dados.url; img.removeAttribute("srcset"); }
    }
    if (dados.nexlead === "pedir-html") enviar({ nexlead: "html", html: htmlLimpo() });
  });

  marcarImagens();
  enviarCores();
})();
`;

// Destaque leve no que dá para editar (só durante a edição).
const ESTILO_DO_EDITOR = `
h1:hover, h2:hover, h3:hover, h4:hover, p:hover, li:hover, a:hover, span:hover, small:hover, strong:hover {
  outline: 1px dashed rgba(37, 99, 235, 0.6); outline-offset: 2px;
}
img { cursor: pointer; }
img:hover { outline: 3px solid rgba(37, 99, 235, 0.8); outline-offset: 2px; }
`;

// Monta o HTML que abre no modo de edição (site + script + estilo do editor).
export function prepararHtmlParaEdicao(html: string) {
  const extra =
    `<style ${MARCA}>${ESTILO_DO_EDITOR}</style>` + `<script ${MARCA}>${SCRIPT_DO_EDITOR}</script>`;
  const fimDoCorpo = html.toLowerCase().lastIndexOf("</body>");
  return fimDoCorpo === -1
    ? html + extra
    : html.slice(0, fimDoCorpo) + extra + html.slice(fimDoCorpo);
}
