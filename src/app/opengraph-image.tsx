// Imagem de prévia do link (1200x630). É ela que aparece quando alguém
// compartilha o site no WhatsApp, Instagram, Facebook, LinkedIn etc.
// O Next.js gera a imagem automaticamente a partir deste "desenho".
import { ImageResponse } from "next/og";

export const alt = "NexLead — Encontre comércios sem site e venda sites com IA";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function ImagemDePrevia() {
  const azul = "#3b82f6";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #0b1220 0%, #0f1a33 60%, #13254d 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="64" height="64" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="9" fill={azul} />
            <path
              d="M16 6.5c-4.1 0-7.4 3.2-7.4 7.2 0 5.2 5.9 10.2 6.8 10.9a1 1 0 0 0 1.2 0c.9-.7 6.8-5.7 6.8-10.9 0-4-3.3-7.2-7.4-7.2Z"
              fill="white"
            />
            <path d="m16 9.6 1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1 1-2.6Z" fill={azul} />
          </svg>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 800 }}>
            Nex<span style={{ color: azul }}>Lead</span>
          </div>
        </div>

        {/* Frase principal */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", flexWrap: "wrap", fontSize: 68, fontWeight: 800, lineHeight: 1.1 }}>
            Encontre comércios sem site e&nbsp;<span style={{ color: azul }}>venda sites com IA</span>
          </div>
          <div style={{ fontSize: 30, color: "#94a3b8" }}>
            Comércios do Google Maps com telefone, WhatsApp e horários.
          </div>
        </div>

        {/* Etiquetas */}
        <div style={{ display: "flex", gap: 16 }}>
          {["Barbearias", "Padarias", "Oficinas", "Clínicas", "e muito mais"].map((texto) => (
            <div
              key={texto}
              style={{
                display: "flex",
                padding: "10px 22px",
                borderRadius: 999,
                border: "2px solid rgba(59,130,246,0.45)",
                background: "rgba(59,130,246,0.12)",
                fontSize: 24,
                color: "#dbeafe",
              }}
            >
              {texto}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
