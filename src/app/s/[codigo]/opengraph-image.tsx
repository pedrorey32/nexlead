// Imagem de prévia do link do site do comércio (aparece no WhatsApp).
// Mostra o nome do comércio, e NÃO a marca NexLead: o link é enviado
// em nome de quem vendeu o site.
import { ImageResponse } from "next/og";
import { criarClienteServidor } from "@/lib/supabase/server";

export const alt = "Prévia do site";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ImagemDePrevia({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  let nome = "Seu novo site";
  if (/^[A-Za-z0-9_-]{12,40}$/.test(codigo)) {
    const supabase = await criarClienteServidor();
    const { data } = await supabase.rpc("site_publico", { codigo });
    const site = Array.isArray(data) ? data[0] : data;
    if (site?.nome_comercio) nome = site.nome_comercio;
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #111827 0%, #1f2937 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 34, color: "#9ca3af" }}>Prévia do novo site</div>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 800, lineHeight: 1.1, marginTop: 20 }}>
          {nome}
        </div>
        <div style={{ fontSize: 30, color: "#d1d5db", marginTop: 30 }}>
          Toque para ver como ficou 👆
        </div>
      </div>
    ),
    size,
  );
}
