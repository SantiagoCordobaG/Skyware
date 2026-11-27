import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Build temporal solo para renderToString durante `npm run build`. Su salida
// (`dist-ssr/`) se elimina al terminar y no forma parte del despliegue.
export default defineConfig({
  define: {
    __SKYWARE_BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
  plugins: [react(), tailwindcss()],
  build: {
    ssr: resolve(import.meta.dirname, "src/ssr/entry-server.jsx"),
    outDir: "dist-ssr",
    emptyOutDir: true,
    copyPublicDir: false,
    rolldownOptions: {
      output: {
        entryFileNames: "entry-server.js",
      },
    },
  },
});
