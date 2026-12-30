// Prepares a photo for reading. A photo of a screen has fine stripes (moiré) that hide the letters completely, and a photo
// of a page has shadows. No single cleaning suits every photo, so each one is read in two ways and the better one is kept:
// "soft" = the stripes smoothed out; "even" = also the light evened out (this one can spoil a crooked page on a dark table).

const MAX_SIDE = 1600;

/** The average around every point (a box of `r` to each side), quickly for any size. */
function average(a: ArrayLike<number>, w: number, h: number, r: number): Float32Array {
  const sum = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++)
    for (let x = 0, line = 0; x < w; x++) {
      line += a[y * w + x];
      sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + line;
    }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const top = Math.max(0, y - r) * (w + 1), bottom = Math.min(h, y + r + 1) * (w + 1);
    const rows = (bottom - top) / (w + 1);
    for (let x = 0; x < w; x++) {
      const left = Math.max(0, x - r), right = Math.min(w, x + r + 1);
      out[y * w + x] = (sum[bottom + right] - sum[top + right] - sum[bottom + left] + sum[top + left]) / ((right - left) * rows);
    }
  }
  return out;
}

function toCanvas(gray: ArrayLike<number>, w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const img = new ImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = gray[i];
    img.data[i * 4 + 3] = 255;
  }
  canvas.getContext("2d")!.putImageData(img, 0, 0);
  return canvas;
}

/** The two versions to read. `source` is an image or a canvas of `width` x `height`. */
export function versionsOf(source: CanvasImageSource, width: number, height: number): HTMLCanvasElement[] {
  const long = Math.max(width, height);
  const scale = long > MAX_SIDE ? MAX_SIDE / long : long < 1000 ? 2 : 1;
  const w = Math.max(1, Math.round(width * scale)), h = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);
  const px = ctx.getImageData(0, 0, w, h).data;
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) gray[i] = px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114;

  const soft = average(average(gray, w, h, 1), w, h, 1);
  const light = average(soft, w, h, Math.round(Math.max(w, h) / 40));
  // a small picture has no stripes to smooth, and smoothing would only blur its letters
  return [toCanvas(long < 1000 ? gray : soft, w, h), toCanvas(soft.map((v, i) => (v / Math.max(light[i], 1)) * 215), w, h)];
}

/** How good a reading is: the words that look real and were read with confidence (from tesseract's TSV output). */
export function readingScore(tsv: string): number {
  let score = 0;
  for (const row of tsv.split("\n")) {
    const c = row.split("\t");
    if (c[0] !== "5" || Number(c[10]) < 60) continue;
    const word = (c[11] ?? "").replace(/[^A-Za-z\u05D0-\u05EA]/g, "");
    if (/^([A-Za-z]{3,}|[\u05D0-\u05EA]{2,})$/.test(word)) score += Number(c[10]) / 100;
  }
  return score;
}
