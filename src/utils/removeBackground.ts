/**
 * Client-side studio background remover for menswear product photos.
 * Flood-fills from all 4 borders so inner garment colors (white collars, stripes, buttons) stay intact.
 */

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read file'));
    };
    reader.onerror = () => reject(reader.error || new Error('File read error'));
    reader.readAsDataURL(file);
  });
}

function processCanvasRemoveBg(img: HTMLImageElement, maxDim = 900): string {
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return '';

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Check if image already has genuine transparency along edges
  let transparentBorderCount = 0;
  let totalBorderCount = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;

  const inspectPixel = (x: number, y: number) => {
    const off = (y * w + x) * 4;
    totalBorderCount++;
    if (data[off + 3] < 200) {
      transparentBorderCount++;
    } else {
      sumR += data[off];
      sumG += data[off + 1];
      sumB += data[off + 2];
    }
  };

  for (let x = 0; x < w; x++) {
    inspectPixel(x, 0);
    if (h > 1) inspectPixel(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    inspectPixel(0, y);
    if (w > 1) inspectPixel(w - 1, y);
  }

  // Already a transparent PNG cutout -> return optimized transparent PNG
  if (transparentBorderCount >= totalBorderCount * 0.12) {
    return canvas.toDataURL('image/png');
  }

  const opaqueBorderCount = Math.max(1, totalBorderCount - transparentBorderCount);
  const bgR = sumR / opaqueBorderCount;
  const bgG = sumG / opaqueBorderCount;
  const bgB = sumB / opaqueBorderCount;

  const bgIsLight = 0.299 * bgR + 0.587 * bgG + 0.114 * bgB >= 170;
  const bgMaxDist = 56;

  const isBgColor = (r: number, g: number, b: number, a: number): boolean => {
    if (a < 30) return true;
    const dr = r - bgR;
    const dg = g - bgG;
    const db = b - bgB;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    if (dist <= bgMaxDist) return true;

    // Clear subtle neutral cast shadows on white/cream studio backdrops
    if (bgIsLight) {
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum >= 172 && sat <= 24) return true;
    }
    return false;
  };

  const n = w * h;
  const visited = new Uint8Array(n);
  const bgMask = new Uint8Array(n);
  const queue = new Int32Array(n);
  let head = 0;
  let tail = 0;

  const enqueue = (x: number, y: number) => {
    const idx = y * w + x;
    if (!visited[idx]) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    if (h > 1) enqueue(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    enqueue(0, y);
    if (w > 1) enqueue(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const off = idx * 4;
    if (isBgColor(data[off], data[off + 1], data[off + 2], data[off + 3])) {
      bgMask[idx] = 1;
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0) {
        const ni = idx - 1;
        if (!visited[ni]) {
          visited[ni] = 1;
          queue[tail++] = ni;
        }
      }
      if (x + 1 < w) {
        const ni = idx + 1;
        if (!visited[ni]) {
          visited[ni] = 1;
          queue[tail++] = ni;
        }
      }
      if (y > 0) {
        const ni = idx - w;
        if (!visited[ni]) {
          visited[ni] = 1;
          queue[tail++] = ni;
        }
      }
      if (y + 1 < h) {
        const ni = idx + w;
        if (!visited[ni]) {
          visited[ni] = 1;
          queue[tail++] = ni;
        }
      }
    }
  }

  // Also clear bright enclosed studio background inside the wooden hanger neck triangle (top 28%)
  const topZoneH = Math.round(h * 0.28);
  const centerLeft = Math.round(w * 0.34);
  const centerRight = Math.round(w * 0.66);
  for (let y = 0; y < topZoneH; y++) {
    for (let x = centerLeft; x < centerRight; x++) {
      const idx = y * w + x;
      if (!bgMask[idx]) {
        const off = idx * 4;
        const r = data[off];
        const g = data[off + 1];
        const b = data[off + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        const dr = r - bgR;
        const dg = g - bgG;
        const db = b - bgB;
        const dist = Math.sqrt(dr * dr + dg * dg + db * db);
        if ((lum >= 198 && sat <= 24 && bgIsLight) || dist <= 32) {
          bgMask[idx] = 1;
        }
      }
    }
  }

  // Apply transparency & anti-aliased edge feathering (4-neighbor check)
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const off = idx * 4;
      if (bgMask[idx]) {
        data[off + 3] = 0;
        continue;
      }

      let bgNeighbors = 0;
      if (x > 0 && bgMask[idx - 1]) bgNeighbors++;
      if (x + 1 < w && bgMask[idx + 1]) bgNeighbors++;
      if (y > 0 && bgMask[idx - w]) bgNeighbors++;
      if (y + 1 < h && bgMask[idx + w]) bgNeighbors++;

      if (bgNeighbors > 0) {
        data[off + 3] = Math.min(data[off + 3], bgNeighbors >= 2 ? 120 : 195);
      }

      if (data[off + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Tightly crop transparent margins so garments hang properly
  if (maxX > minX && maxY > minY) {
    const pad = 4;
    const cx = Math.max(0, minX - pad);
    const cy = Math.max(0, minY - pad);
    const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
    const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);
    const cropped = document.createElement('canvas');
    cropped.width = cw;
    cropped.height = ch;
    const cctx = cropped.getContext('2d');
    if (cctx) {
      cctx.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
      return cropped.toDataURL('image/png');
    }
  }

  return canvas.toDataURL('image/png');
}

export async function processUploadedGarmentImage(
  file: File,
  autoRemoveBg = true,
  maxDim = 900
): Promise<string> {
  const rawUrl = await readFileAsDataUrl(file);
  if (!autoRemoveBg) {
    if (file.size <= 400_000) return rawUrl;
    try {
      const img = await loadHtmlImage(rawUrl);
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return rawUrl;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      return canvas.toDataURL(mime, 0.86);
    } catch {
      return rawUrl;
    }
  }

  try {
    const img = await loadHtmlImage(rawUrl);
    return processCanvasRemoveBg(img, maxDim) || rawUrl;
  } catch {
    return rawUrl;
  }
}

export async function removeBackgroundFromImageSource(src: string): Promise<string> {
  const img = await loadHtmlImage(src);
  return processCanvasRemoveBg(img, 900) || src;
}
