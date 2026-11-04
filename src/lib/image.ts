/**
 * Shrinks an uploaded image and returns it as a data URL, so photos fit in browser storage.
 * Covers become JPEG; logos keep transparency as PNG.
 */
export async function imageToDataUrl(file: File, maxSide: number, kind: "photo" | "logo" = "photo"): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Зөвхөн зураг оруулна уу.");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Зургийг уншиж чадсангүй."));
      el.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Зургийг боловсруулж чадсангүй.");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return kind === "logo" ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.8);
  } finally {
    URL.revokeObjectURL(url);
  }
}
