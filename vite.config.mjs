import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [
    react(),
    {
      name: "portfolio-entry",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          // A static host serves the compiled entry. Vite always uses the source.
          return html.replace("./portfolio.js", "/src/main.jsx");
        },
      },
    },
  ],
});
