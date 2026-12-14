"use client";

// Planeta Terra "holográfico" girando (fundo do painel).
// Desenhado do zero num <canvas> 2D, SEM biblioteca e SEM imagens:
// - esfera azul escura com brilho na borda e em volta;
// - linhas de latitude/longitude (a "grade" do globo);
// - continentes feitos de quadradinhos azuis (mapa compacto em mapa-terra.ts);
// - o lado de trás aparece bem fraquinho, como um holograma;
// - linhas verdes saindo do Brasil para outros continentes, com um brilho que corre.
//
// Cuidados para NÃO deixar o site pesado:
// - desenha no máximo ~30 quadros por segundo (o giro é lento, não precisa de mais);
// - PAUSA quando o planeta sai da tela ou a aba fica escondida;
// - nitidez limitada a 1,5x;
// - quem pediu ao sistema para "reduzir animações" vê o planeta girando devagar
//   (como o fundo animado do site), mas sem o brilho correndo nas linhas verdes.
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  MAPA_COLUNAS,
  MAPA_LINHAS,
  MAPA_PASSO,
  MAPA_TERRA_BASE64,
} from "@/components/efeitos/mapa-terra";

type Ponto = [number, number]; // [latitude, longitude] em graus

// Cidades do Brasil marcadas no planeta.
const CIDADES: Ponto[] = [
  [-23.55, -46.63], // São Paulo
  [-22.91, -43.17], // Rio de Janeiro
  [-15.79, -47.88], // Brasília
  [-12.97, -38.5], // Salvador
  [-8.05, -34.88], // Recife
  [-3.73, -38.52], // Fortaleza
  [-3.12, -60.02], // Manaus
  [-30.03, -51.23], // Porto Alegre
];

// Linhas verdes: de uma cidade do Brasil para outro continente.
const ROTAS: { de: Ponto; para: Ponto }[] = [
  { de: CIDADES[0], para: [40.71, -74.01] }, // São Paulo → Nova York
  { de: CIDADES[0], para: [38.72, -9.14] }, // São Paulo → Lisboa
  { de: CIDADES[1], para: [51.51, -0.13] }, // Rio → Londres
  { de: CIDADES[4], para: [6.52, 3.38] }, // Recife → Lagos (África)
  { de: CIDADES[0], para: [-26.2, 28.05] }, // São Paulo → Joanesburgo
  { de: CIDADES[0], para: [19.43, -99.13] }, // São Paulo → Cidade do México
  { de: CIDADES[5], para: [48.86, 2.35] }, // Fortaleza → Paris
  { de: CIDADES[1], para: [25.2, 55.27] }, // Rio → Dubai
];

// Ajustes do visual
const INCLINACAO = -0.3; // inclina para mostrar mais o hemisfério sul (radianos)
const LONGITUDE_INICIAL = -50; // começa com o Brasil de frente
const GIRO_POR_SEGUNDO = 4; // graus por segundo
const RAIO = 0.4; // tamanho da bola em relação ao quadro (o resto é o brilho em volta)
const INTERVALO_QUADROS = 1000 / 30; // ~30 quadros por segundo

const GRAUS = Math.PI / 180;

// Converte latitude/longitude em um ponto 3D numa bola de raio 1.
function paraXYZ([lat, lon]: Ponto): [number, number, number] {
  const f = lat * GRAUS;
  const l = lon * GRAUS;
  return [Math.cos(f) * Math.sin(l), Math.sin(f), Math.cos(f) * Math.cos(l)];
}

// Lê o mapa compacto e devolve os quadradinhos de terra (em 3D).
// "borda" = terra encostada na água (desenhada mais forte, como no contorno).
function lerMapa() {
  const bytes = Uint8Array.from(atob(MAPA_TERRA_BASE64), (c) => c.charCodeAt(0));
  const ehTerra = (linha: number, coluna: number) => {
    if (linha < 0 || linha >= MAPA_LINHAS) return false;
    const c = (coluna + MAPA_COLUNAS) % MAPA_COLUNAS;
    const i = linha * MAPA_COLUNAS + c;
    return (bytes[i >> 3] & (1 << (i & 7))) !== 0;
  };
  const miolo: number[] = [];
  const borda: number[] = [];
  for (let linha = 0; linha < MAPA_LINHAS; linha++) {
    for (let coluna = 0; coluna < MAPA_COLUNAS; coluna++) {
      if (!ehTerra(linha, coluna)) continue;
      const lat = 90 - MAPA_PASSO / 2 - linha * MAPA_PASSO;
      const lon = -180 + MAPA_PASSO / 2 + coluna * MAPA_PASSO;
      const naBorda =
        !ehTerra(linha - 1, coluna) ||
        !ehTerra(linha + 1, coluna) ||
        !ehTerra(linha, coluna - 1) ||
        !ehTerra(linha, coluna + 1);
      (naBorda ? borda : miolo).push(...paraXYZ([lat, lon]));
    }
  }
  return { miolo: Float32Array.from(miolo), borda: Float32Array.from(borda) };
}

// Linhas da grade (latitude e longitude), cada uma como uma lista de pontos 3D.
function montarGrade() {
  const linhas: Float32Array[] = [];
  for (let lon = -180; lon < 180; lon += 20) {
    const pts: number[] = [];
    for (let lat = -90; lat <= 90; lat += 4) pts.push(...paraXYZ([lat, lon]));
    linhas.push(Float32Array.from(pts));
  }
  for (let lat = -60; lat <= 60; lat += 20) {
    const pts: number[] = [];
    for (let lon = -180; lon <= 180; lon += 4) pts.push(...paraXYZ([lat, lon]));
    linhas.push(Float32Array.from(pts));
  }
  return linhas;
}

// Caminho curvo de uma rota (sobe um pouco acima da superfície, como um arco).
function montarArco(de: Ponto, para: Ponto) {
  const a = paraXYZ(de);
  const b = paraXYZ(para);
  const angulo = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const altura = 0.06 + 0.2 * (angulo / Math.PI);
  const pts: number[] = [];
  const PASSOS = 48;
  for (let i = 0; i <= PASSOS; i++) {
    const t = i / PASSOS;
    // interpolação esférica entre os dois pontos
    const s = Math.sin(angulo) || 1;
    const k1 = Math.sin((1 - t) * angulo) / s;
    const k2 = Math.sin(t * angulo) / s;
    const r = 1 + altura * Math.sin(Math.PI * t);
    pts.push((k1 * a[0] + k2 * b[0]) * r, (k1 * a[1] + k2 * b[1]) * r, (k1 * a[2] + k2 * b[2]) * r);
  }
  return Float32Array.from(pts);
}

export function PlanetaTerra({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const terra = lerMapa();
    const grade = montarGrade();
    const arcos = ROTAS.map((rota) => montarArco(rota.de, rota.para));
    const cidades = CIDADES.map(paraXYZ);
    const destinos = ROTAS.map((rota) => paraXYZ(rota.para));

    const reduzirAnimacao = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nitidez = Math.min(window.devicePixelRatio || 1, 1.5);
    const cosT = Math.cos(INCLINACAO);
    const sinT = Math.sin(INCLINACAO);

    let tamanho = 0; // lado do quadro, em pixels reais
    let longitude = LONGITUDE_INICIAL;
    let tempo = 0; // segundos de animação (para o brilho das linhas verdes)
    let quadro = 0;
    let ultimo = 0;
    let visivelNaTela = false;

    // Gira um ponto 3D conforme o giro atual e a inclinação.
    // Devolve [x, y, profundidade] (profundidade > 0 = lado da frente).
    let cosL = 1;
    let sinL = 0;
    function girar(x: number, y: number, z: number): [number, number, number] {
      const x1 = x * cosL - z * sinL;
      const z1 = z * cosL + x * sinL;
      return [x1, y * cosT - z1 * sinT, y * sinT + z1 * cosT];
    }

    function desenhar() {
      const lado = tamanho;
      if (!lado) return;
      const c = lado / 2; // centro
      const R = lado * RAIO; // raio da bola
      cosL = Math.cos(longitude * GRAUS);
      sinL = Math.sin(longitude * GRAUS);
      ctx!.clearRect(0, 0, lado, lado);
      ctx!.globalCompositeOperation = "source-over";

      // 1) Brilho azul em volta da bola
      const halo = ctx!.createRadialGradient(c, c, R * 0.85, c, c, R * 1.3);
      halo.addColorStop(0, "rgba(40, 120, 255, 0.45)");
      halo.addColorStop(0.35, "rgba(30, 90, 230, 0.18)");
      halo.addColorStop(1, "rgba(20, 60, 200, 0)");
      ctx!.fillStyle = halo;
      ctx!.fillRect(0, 0, lado, lado);

      // 2) A bola: escura no meio e mais clara na borda (efeito de vidro)
      const corpo = ctx!.createRadialGradient(c - R * 0.2, c - R * 0.25, R * 0.1, c, c, R);
      corpo.addColorStop(0, "rgba(10, 25, 60, 0.95)");
      corpo.addColorStop(0.7, "rgba(8, 30, 85, 0.95)");
      corpo.addColorStop(1, "rgba(35, 100, 230, 0.9)");
      ctx!.beginPath();
      ctx!.arc(c, c, R, 0, Math.PI * 2);
      ctx!.fillStyle = corpo;
      ctx!.fill();

      // A partir daqui as cores "somam luz" (fica com cara de holograma)
      ctx!.globalCompositeOperation = "lighter";

      // 3) Grade de latitude/longitude (trás bem fraca, frente mais visível)
      const gradeFrente = new Path2D();
      const gradeTras = new Path2D();
      for (const linha of grade) {
        let antes: [number, number, number] | null = null;
        for (let i = 0; i < linha.length; i += 3) {
          const p = girar(linha[i], linha[i + 1], linha[i + 2]);
          if (antes) {
            const caminho = antes[2] + p[2] > 0 ? gradeFrente : gradeTras;
            caminho.moveTo(c + antes[0] * R, c - antes[1] * R);
            caminho.lineTo(c + p[0] * R, c - p[1] * R);
          }
          antes = p;
        }
      }
      ctx!.lineWidth = Math.max(1, lado / 900);
      ctx!.strokeStyle = "rgba(90, 160, 255, 0.10)";
      ctx!.stroke(gradeTras);
      ctx!.strokeStyle = "rgba(110, 180, 255, 0.35)";
      ctx!.stroke(gradeFrente);

      // 4) Continentes: quadradinhos azuis (borda mais forte)
      const q = Math.max(1, R * 0.012); // tamanho do quadradinho
      function pontos(lista: Float32Array, frente: Path2D, meio: Path2D, tras: Path2D) {
        for (let i = 0; i < lista.length; i += 3) {
          const p = girar(lista[i], lista[i + 1], lista[i + 2]);
          const alvo = p[2] > 0.35 ? frente : p[2] > 0 ? meio : tras;
          alvo.rect(c + p[0] * R - q / 2, c - p[1] * R - q / 2, q, q);
        }
      }
      const mioloFrente = new Path2D();
      const mioloMeio = new Path2D();
      const mioloTras = new Path2D();
      const bordaFrente = new Path2D();
      const bordaMeio = new Path2D();
      const bordaTras = new Path2D();
      pontos(terra.miolo, mioloFrente, mioloMeio, mioloTras);
      pontos(terra.borda, bordaFrente, bordaMeio, bordaTras);
      ctx!.fillStyle = "rgba(60, 130, 255, 0.05)";
      ctx!.fill(mioloTras);
      ctx!.fillStyle = "rgba(100, 170, 255, 0.12)";
      ctx!.fill(bordaTras);
      ctx!.fillStyle = "rgba(60, 140, 255, 0.35)";
      ctx!.fill(mioloMeio);
      ctx!.fillStyle = "rgba(60, 140, 255, 0.55)";
      ctx!.fill(mioloFrente);
      ctx!.fillStyle = "rgba(140, 205, 255, 0.6)";
      ctx!.fill(bordaMeio);
      ctx!.fillStyle = "rgba(160, 215, 255, 0.95)";
      ctx!.fill(bordaFrente);

      // 5) Contorno brilhante da bola
      ctx!.beginPath();
      ctx!.arc(c, c, R, 0, Math.PI * 2);
      ctx!.lineWidth = Math.max(2, lado / 260);
      ctx!.strokeStyle = "rgba(70, 150, 255, 0.35)";
      ctx!.stroke();
      ctx!.lineWidth = Math.max(1, lado / 700);
      ctx!.strokeStyle = "rgba(170, 220, 255, 0.8)";
      ctx!.stroke();

      // 6) Linhas verdes do Brasil para o mundo, com um brilho que corre
      const visivel = (p: [number, number, number]) => p[2] > 0 || p[0] * p[0] + p[1] * p[1] > 1;
      arcos.forEach((arco, n) => {
        const total = arco.length / 3;
        const ciclo = 1.4; // a linha toda + um tempinho apagada
        const frente = (tempo * 0.35 + n * 0.37) % ciclo; // vai de 0 a 1,4 e recomeça
        const trilho = new Path2D();
        const brilho = new Path2D();
        let antes: [number, number, number] | null = null;
        for (let i = 0; i < total; i++) {
          const p = girar(arco[i * 3], arco[i * 3 + 1], arco[i * 3 + 2]);
          if (antes && visivel(p) && visivel(antes)) {
            const t = i / (total - 1);
            const de: [number, number] = [c + antes[0] * R, c - antes[1] * R];
            const ate: [number, number] = [c + p[0] * R, c - p[1] * R];
            trilho.moveTo(...de);
            trilho.lineTo(...ate);
            if (t <= frente && t >= frente - 0.3) {
              brilho.moveTo(...de);
              brilho.lineTo(...ate);
            }
          }
          antes = p;
        }
        ctx!.lineWidth = Math.max(1, lado / 800);
        ctx!.strokeStyle = "rgba(40, 210, 130, 0.4)";
        ctx!.stroke(trilho);
        ctx!.lineWidth = Math.max(2, lado / 350);
        ctx!.strokeStyle = "rgba(110, 255, 180, 1)";
        ctx!.stroke(brilho);
      });

      // 7) Pontos: cidades do Brasil (azul claro) e destinos (verde)
      function ponto(xyz: [number, number, number], cor: string, halo: string) {
        const p = girar(...xyz);
        if (p[2] <= 0) return;
        const x = c + p[0] * R;
        const y = c - p[1] * R;
        const r = Math.max(1.5, lado / 400);
        ctx!.fillStyle = halo;
        ctx!.beginPath();
        ctx!.arc(x, y, r * 3, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.fillStyle = cor;
        ctx!.beginPath();
        ctx!.arc(x, y, r, 0, Math.PI * 2);
        ctx!.fill();
      }
      cidades.forEach((xyz) => ponto(xyz, "rgba(200, 230, 255, 1)", "rgba(80, 160, 255, 0.3)"));
      destinos.forEach((xyz) => ponto(xyz, "rgba(140, 255, 190, 1)", "rgba(40, 220, 130, 0.3)"));
    }

    // Laço de animação (~30 quadros por segundo, só enquanto aparece na tela)
    function animar() {
      const agora = performance.now();
      quadro = requestAnimationFrame(animar);
      if (agora - ultimo < INTERVALO_QUADROS) return;
      const passou = ultimo ? Math.min(0.1, (agora - ultimo) / 1000) : 0;
      ultimo = agora;
      longitude -= GIRO_POR_SEGUNDO * passou;
      if (!reduzirAnimacao) tempo += passou; // brilho das linhas verdes
      desenhar();
    }
    function ligar() {
      if (quadro || !visivelNaTela || document.hidden) return;
      ultimo = 0;
      quadro = requestAnimationFrame(animar);
    }
    function desligar() {
      cancelAnimationFrame(quadro);
      quadro = 0;
    }

    // Acompanha o tamanho na tela (celular x computador)
    const observadorTamanho = new ResizeObserver(() => {
      const novo = Math.round(canvas.offsetWidth * nitidez);
      if (novo === tamanho) return;
      tamanho = novo;
      canvas.width = novo;
      canvas.height = novo;
      desenhar();
    });
    observadorTamanho.observe(canvas);

    // Pausa quando sai da tela ou a aba fica escondida
    const observador = new IntersectionObserver(([entrada]) => {
      visivelNaTela = entrada.isIntersecting;
      if (visivelNaTela) ligar();
      else desligar();
    });
    observador.observe(canvas);
    function aoTrocarAba() {
      if (document.hidden) desligar();
      else ligar();
    }
    document.addEventListener("visibilitychange", aoTrocarAba);

    canvas.style.opacity = "1"; // aparece suavemente

    return () => {
      desligar();
      observador.disconnect();
      observadorTamanho.disconnect();
      document.removeEventListener("visibilitychange", aoTrocarAba);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={cn("aspect-square w-full opacity-0 transition-opacity duration-1000", className)}
    />
  );
}
