import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
 
const __dirname = dirname(fileURLToPath(import.meta.url));
 
export default defineConfig({
  plugins: [react(), tailwindcss()],
 
  build: {
    outDir: resolve(__dirname, "../server/public"),
    emptyOutDir: true,
  },
});