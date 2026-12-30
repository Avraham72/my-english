/// <reference types="node" />
import { createReadStream, readFileSync } from "node:fs";
import { basename } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// What reading a picture needs (tesseract.js), served from our own site under ocr/ with their original names.
// The phone downloads them only when someone adds words from a picture, and then keeps them (runtimeCaching below).
const OCR_FILES = [
  "tesseract.js/dist/worker.min.js",
  "tesseract.js-core/tesseract-core-lstm.wasm.js",
  "tesseract.js-core/tesseract-core-simd-lstm.wasm.js",
  "tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js",
  "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
  "@tesseract.js-data/heb/4.0.0_best_int/heb.traineddata.gz",
].map((f) => `node_modules/${f}`);

const ocrFiles = (): Plugin => ({
  name: "ocr-files",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = (req.url ?? "").split("?")[0];
      const file = path.startsWith("/ocr/") && OCR_FILES.find((f) => basename(f) === basename(path));
      if (!file) return next();
      res.setHeader("Content-Type", file.endsWith(".js") ? "text/javascript" : "application/octet-stream");
      createReadStream(file).pipe(res);
    });
  },
  generateBundle() {
    for (const f of OCR_FILES) this.emitFile({ type: "asset", fileName: `ocr/${basename(f)}`, source: readFileSync(f) });
  },
});

// The app is a PWA: on iPhone open it in Safari → Share → "Add to Home Screen";
// on Android Chrome offers "Install app". Everything is cached, so it works offline.
export default defineConfig({
  base: "./",
  plugins: [
    react(),
    ocrFiles(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg", "apple-touch-icon.png"],
      workbox: {
        // the heavy files for pictures and PDF: not at install, only when first used
        globIgnores: ["**/node_modules/**/*", "ocr/**", "assets/pdf*"],
        runtimeCaching: [{
          urlPattern: /\/(ocr\/|assets\/pdf)[^?]*$/,
          handler: "CacheFirst",
          options: { cacheName: "read-files", expiration: { maxEntries: 12 }, cacheableResponse: { statuses: [200] } },
        }],
      },
      manifest: {
        name: "My English",
        short_name: "My English",
        description: "לימוד אנגלית לילדים",
        lang: "he",
        dir: "rtl",
        display: "standalone",
        orientation: "portrait",
        background_color: "#170a33",
        theme_color: "#34195e",
        start_url: ".",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
});
