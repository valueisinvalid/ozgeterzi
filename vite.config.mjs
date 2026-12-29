import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync } from "node:fs";

const fonts = ["OutputSans2Beta-Regular.woff2", "LithographerTextVariableV1.woff2"];
const hasFonts = fonts.every(file => existsSync(`public/licensed/${file}`));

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
          const page = html.replace("./portfolio.js", "/src/main.jsx");
          if (!hasFonts) return page;
          return page.replace("</head>", '<link rel="stylesheet" href="/src/licensed.css" /></head>');
        },
      },
    },
  ],
});
