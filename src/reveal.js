// Layer zero is transparent so it always matches the opening photo's responsive crop.
export function attachReveal(cover, urls, mode) {
  const canvas = cover.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const photos = urls.map(() => new Image());
  const ready = image => image.complete && image.naturalWidth > 0;
  const nextLayer = layer => (layer + 1) % (photos.length + 1);
  let grid, previous;
  let seeded = true;

  function paint(index) {
    const { cols, tile, layers, opacity } = grid;
    const x = index % cols * tile;
    const y = Math.floor(index / cols) * tile;
    const layer = layers[index];
    if (!layer || !opacity[index]) {
      ctx.clearRect(x, y, tile, tile);
      return;
    }
    // Keep the stroke visible when the desired photo is still in transit.
    const requested = photos[layer - 1];
    const image = ready(requested) ? requested : photos.find(ready);
    if (!image) return;
    // Don't sample beyond the edge of the source in partial edge tiles.
    const width = Math.min(tile, canvas.width - x);
    const height = Math.min(tile, canvas.height - y);
    const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
    const left = (image.naturalWidth * scale - canvas.width) / 2;
    const top = (image.naturalHeight * scale - canvas.height) / 2;
    if (opacity[index] < 255) ctx.clearRect(x, y, width, height);
    ctx.globalAlpha = opacity[index] / 255;
    ctx.drawImage(image, (x + left) / scale, (y + top) / scale,
      width / scale, height / scale, x, y, width, height);
  }

  // Only new strokes retire old tiles. Keep the layer index for the next visit.
  function refreshTrail() {
    const { trail, opacity, limit } = grid;
    let age = trail.size;
    for (const i of trail) {
      age--;
      if (age >= limit) {
        trail.delete(i);
        opacity[i] = 0;
        paint(i);
        continue;
      }
      const alpha = mode === "fade" ? Math.round(255 * Math.min(1, 2 * (1 - age / limit))) : 255;
      if (alpha === opacity[i]) continue;
      opacity[i] = alpha;
      paint(i);
    }
  }

  function drawTrail() {
    const { cols, rows, layers, tile, trail } = grid;
    const start = Math.floor(cols * .09);
    const end = Math.floor(cols * .89);
    const high = cols < rows ? .46 : .24;
    // Keep the starting tiles above the cyclist.
    const visibleRows = canvas.height / tile;
    const low = Math.min(.75, .78 - 1 / visibleRows);
    let lastRow = Math.floor(visibleRows * low);
    for (let x = start; x <= end; x++) {
      const t = (x - start) / (end - start);
      const y = Math.floor(visibleRows * (low - (low - high) * t ** 1.35));
      for (let row = Math.max(y, lastRow - 1); row >= y; row--) {
        const i = row * cols + x;
        layers[i] = 1;
        trail.add(i);
      }
      lastRow = y;
    }
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = cover;
    if (!w || !h) return;
    const density = Math.min(window.devicePixelRatio, 2, Math.sqrt(16000000 / (w * h)));
    if (grid?.w === w && grid.h === h && grid.density === density) return;
    const old = grid;
    const width = canvas.width = Math.round(w * density);
    const height = canvas.height = Math.round(h * density);
    const tile = Math.round(Math.max(32, Math.min(68, w / 24)) * density);
    const cols = Math.ceil(width / tile), rows = Math.ceil(height / tile);
    const layers = new Uint8Array(cols * rows);
    const opacity = new Uint8Array(layers.length);
    const trail = new Set();
    const limit = mode === "original" ? layers.length
      : mode === "fade" ? Math.max(36, Math.round(layers.length * .10))
      : Math.max(24, Math.round(layers.length * .055));
    grid = { w, h, cols, rows, tile, layers, density, opacity, trail, limit };
    previous = null;
    if (seeded) drawTrail();
    else if (old) {
      // Preserve both the photo per tile and the order of the visible stroke.
      const mapped = new Map();
      for (let i = 0; i < layers.length; i++) {
        const x = Math.floor((i % cols + .5) / cols * old.cols);
        const y = Math.floor((Math.floor(i / cols) + .5) / rows * old.rows);
        const source = y * old.cols + x;
        layers[i] = old.layers[source];
        if (!mapped.has(source)) mapped.set(source, []);
        mapped.get(source).push(i);
      }
      for (const source of old.trail) {
        for (const i of mapped.get(source) ?? []) trail.add(i);
      }
    }
    refreshTrail();
  }

  function point(event) {
    if (!grid || !event.isPrimary || event.target.closest("header, button")) {
      previous = null;
      return;
    }
    const rect = cover.getBoundingClientRect();
    const { density, tile, cols, layers, trail, opacity } = grid;
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) {
      previous = null;
      return;
    }
    const col = Math.min(cols - 1, Math.floor(x * density / tile));
    const row = Math.min(grid.rows - 1, Math.floor(y * density / tile));
    const dx = previous ? col - previous.col : 0;
    const dy = previous ? row - previous.row : 0;
    if (previous && !dx && !dy) return;
    // Fill skipped cells on fast sweeps without repainting a cell for each pixel.
    const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
    for (let s = steps - 1; s >= 0; s--) {
      const i = Math.round(row - dy * s / steps) * cols + Math.round(col - dx * s / steps);
      layers[i] = nextLayer(layers[i]);
      trail.delete(i);
      opacity[i] = 0;
      if (layers[i]) trail.add(i);
      else paint(i);
    }
    refreshTrail();
    previous = { col, row };
    seeded = false;
    cover.classList.add("painted");
  }

  function lift(event) {
    if (event.type !== "pointerup" || event.pointerType !== "mouse") previous = null;
  }

  function reset() {
    if (!grid) return;
    seeded = false;
    previous = null;
    grid.layers.fill(0);
    grid.opacity.fill(0);
    grid.trail.clear();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    cover.classList.remove("painted");
  }

  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  for (const type of ["pointerdown", "pointermove"]) cover.addEventListener(type, point, options);
  for (const type of ["pointerup", "pointerleave", "pointercancel"]) cover.addEventListener(type, lift, options);
  window.addEventListener("blur", lift, options);
  window.addEventListener("scroll", lift, options);
  const observer = new ResizeObserver(resize);
  observer.observe(cover);
  resize();
  photos.forEach((image, index) => {
    image.fetchPriority = index < 2 ? "auto" : "low";
    image.onload = () => {
      if (!grid) return;
      // A fast stroke or reset may have moved on while this photo loaded.
      for (const i of grid.trail) {
        const layer = grid.layers[i];
        if (layer === index + 1 || !ready(photos[layer - 1])) paint(i);
      }
    };
    image.onerror = () => {
      image.onerror = null;
      image.src = urls[index];
    };
    image.src = urls[index];
  });
  return {
    reset,
    destroy() {
      controller.abort();
      observer.disconnect();
      photos.forEach(image => { image.onload = image.onerror = null; });
    }
  };
}
