// Browser-only image compression: decode -> resize -> WebP (jSquash = Squoosh codecs in WASM).
// jSquash is imported lazily, so the WASM only downloads when someone picks an image.

export type ImagePreset = "logo" | "cover" | "post" | "event-cover";

type PresetConfig = {
  maxSide: number; // longest side in px
  quality: number; // first WebP quality to try
  minQuality: number; // below this we fail instead of shipping a bad image
  maxBytes: number; // must stay under the bucket's 512 KB limit
};

export const PRESETS: Record<ImagePreset, PresetConfig> = {
  // shown at 40-72 px, so 256 covers 3x screens
  logo: { maxSide: 256, quality: 85, minQuality: 50, maxBytes: 100 * 1024 },
  // shown at most ~582 px wide, so 1200 covers 2x screens
  "event-cover": { maxSide: 1200, quality: 80, minQuality: 45, maxBytes: 400 * 1024 },
  // full-width club page hero
  cover: { maxSide: 1600, quality: 78, minQuality: 45, maxBytes: 450 * 1024 },
  // news / notice image, shown at most ~1200 px wide
  post: { maxSide: 1200, quality: 80, minQuality: 45, maxBytes: 400 * 1024 },
};

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_INPUT_BYTES = 25 * 1024 * 1024;
const MAX_INPUT_PIXELS = 50_000_000;

export type CompressedImage = { blob: Blob; width: number; height: number; quality: number };

export async function compressImage(file: File, preset: ImagePreset): Promise<CompressedImage> {
  const cfg = PRESETS[preset];

  if (!ALLOWED_TYPES.includes(file.type)) throw new Error("Зөвхөн JPG, PNG эсвэл WebP зураг оруулна уу.");
  if (file.size > MAX_INPUT_BYTES) throw new Error("Зураг хэт том байна (25 MB-аас бага байх ёстой).");

  // createImageBitmap applies EXIF rotation, so phone photos stay upright
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Зургийг уншиж чадсангүй.");
  }

  try {
    if (bitmap.width * bitmap.height > MAX_INPUT_PIXELS) throw new Error("Зургийн нягтрал хэт өндөр байна.");

    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Зургийг боловсруулж чадсангүй.");
    ctx.drawImage(bitmap, 0, 0);
    let pixels = ctx.getImageData(0, 0, bitmap.width, bitmap.height);

    // only shrink, keep aspect ratio
    const scale = Math.min(1, cfg.maxSide / Math.max(pixels.width, pixels.height));
    if (scale < 1) {
      const { default: resize } = await import("@jsquash/resize");
      pixels = await resize(pixels, {
        width: Math.max(1, Math.round(pixels.width * scale)),
        height: Math.max(1, Math.round(pixels.height * scale)),
      });
    }

    // too big? drop quality a step and retry
    const { encode } = await import("@jsquash/webp");
    let quality = cfg.quality;
    for (;;) {
      const bytes = await encode(pixels, { quality, method: 6 }); // method 6 = smallest output
      if (bytes.byteLength <= cfg.maxBytes) {
        return { blob: new Blob([bytes], { type: "image/webp" }), width: pixels.width, height: pixels.height, quality };
      }
      if (quality <= cfg.minQuality) throw new Error("Зургийг жижигрүүлж чадсангүй. Өөр зураг сонгоно уу.");
      quality = Math.max(cfg.minQuality, quality - 10);
    }
  } finally {
    bitmap.close();
  }
}
