// Diminui uma foto NO NAVEGADOR antes de enviar (máx. 1600 px, formato JPG).
// Assim o envio é rápido e o site continua leve para abrir no celular.
export async function reduzirFoto(arquivo: File): Promise<Blob> {
  const imagem = await createImageBitmap(arquivo);
  const escala = Math.min(1, 1600 / Math.max(imagem.width, imagem.height));
  const tela = document.createElement("canvas");
  tela.width = Math.round(imagem.width * escala);
  tela.height = Math.round(imagem.height * escala);
  tela.getContext("2d")?.drawImage(imagem, 0, 0, tela.width, tela.height);
  imagem.close();
  return new Promise((pronto, falhou) =>
    tela.toBlob((blob) => (blob ? pronto(blob) : falhou(new Error("foto"))), "image/jpeg", 0.85),
  );
}
