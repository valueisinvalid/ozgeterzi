import { writeFile } from "node:fs/promises";
import { build } from "vite";

// The existing static host serves index.html and assets directly from the repo.
// Compile just the React entry and reuse the same images and stylesheet.
const { output } = await build({
  build: {
    write: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: "src/main.jsx",
      output: { entryFileNames: "portfolio.js", assetFileNames: "assets/[name][extname]" },
    },
  },
});
const entry = output.find(file => file.isEntry);
await writeFile(entry.fileName, entry.code);
