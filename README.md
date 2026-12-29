# ozgeterzi.com

Melike Özge Terzi’s portfolio, built with React and Vite.

Run `npm ci` followed by `npm run dev` for local development. Run `npm run build` and `npm run test:sites` to check the production build in `dist/client`.

For hosts that serve the repository root directly, `index.html` uses the stylesheet in `src` and the compiled `portfolio.js`. Run `npm run build:static` after editing the React source and commit the updated bundle.

The public version uses CirrusCumulus and system fallback fonts. The two private webfont files referenced in `src/licensed.css` stay out of Git. Vite uses them when both files are available in `public/licensed`.
