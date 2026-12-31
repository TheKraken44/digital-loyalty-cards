import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

// Renders the Wallet card's "stamps" strip: a grid of circles.
// Empty = outlined circle. Filled = a die (pass-model/stamp.png if you
// provide one, otherwise a drawn SVG die). Transparent background → the card
// colour (aubergine, or green when a reward is ready) shows through.
// Apple strip size (storeCard): 375×144 @1x, ×2, ×3.

const BASE_W = 375;
const BASE_H = 144;

// Optional custom stamp artwork, loaded once as a data URI (embedded in the SVG).
let stampHref: string | null | undefined;
function stampImage(): string | null {
  if (stampHref !== undefined) return stampHref;
  try {
    const p = path.join(process.cwd(), "pass-model", "stamp.png");
    stampHref = "data:image/png;base64," + fs.readFileSync(p).toString("base64");
  } catch {
    stampHref = null;
  }
  return stampHref;
}

// Default stamp: a die showing five.
export function drawnDie(cx: number, cy: number, r: number): string {
  const f = (n: number) => n.toFixed(1);
  const s = r * 1.1;
  const d = s * 0.27;
  const pips = [[-d, -d], [d, -d], [0, 0], [-d, d], [d, d]]
    .map(([x, y]) => `<circle cx="${f(cx + x)}" cy="${f(cy + y)}" r="${f(s * 0.085)}" fill="#38204F"/>`)
    .join("");
  return `<rect x="${f(cx - s / 2)}" y="${f(cy - s / 2)}" width="${f(s)}" height="${f(s)}" rx="${f(s * 0.2)}" fill="#F5F0E8"/>` + pips;
}

function ring(cx: number, cy: number, r: number): string {
  // léger disque sombre translucide → le slot vide reste lisible par-dessus la photo
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(20,10,30,0.45)" stroke="#A98BC9" stroke-width="2.5"/>`;
}

function buildSvg(filled: number, goal: number, scale: number, scrim = false): string {
  const rows = Math.max(1, Math.ceil(goal / 5));
  const cols = Math.ceil(goal / rows);
  const padX = 22;
  const padY = 16;
  const gapX = 12;
  const gapY = 14;
  const cellW = (BASE_W - padX * 2 - gapX * (cols - 1)) / cols;
  const cellH = (BASE_H - padY * 2 - gapY * (rows - 1)) / rows;
  const r = Math.min(cellW, cellH) / 2;
  const href = stampImage();
  const imgSize = r * 1.78;

  const parts: string[] = [];
  // voile sombre par-dessus la photo de fond pour garder les ronds lisibles
  if (scrim) parts.push(`<rect x="0" y="0" width="${BASE_W}" height="${BASE_H}" fill="rgba(30,16,44,0.42)"/>`);
  for (let i = 0; i < goal; i++) {
    const row = Math.floor(i / cols);
    const colCount = Math.min(cols, goal - row * cols);
    const col = i - row * cols;
    const rowW = colCount * cellW + (colCount - 1) * gapX;
    const startX = (BASE_W - rowW) / 2;
    const cx = startX + col * (cellW + gapX) + cellW / 2;
    const cy = padY + row * (cellH + gapY) + cellH / 2;

    parts.push(ring(cx, cy, r)); // le slot (rond) est toujours visible
    if (i < filled) {
      parts.push(
        href
          ? `<image xlink:href="${href}" x="${(cx - imgSize / 2).toFixed(1)}" y="${(cy - imgSize / 2).toFixed(1)}" width="${imgSize.toFixed(1)}" height="${imgSize.toFixed(1)}" preserveAspectRatio="xMidYMid meet"/>`
          : drawnDie(cx, cy, r)
      );
    }
  }

  const w = Math.round(BASE_W * scale);
  const h = Math.round(BASE_H * scale);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${BASE_W} ${BASE_H}">${parts.join("")}</svg>`;
}

// Renders one resolution: stamp grid (+ scrim) OVER the background strip
// (pass-model/strip*.png, background artwork). Missing image → transparent.
async function composeOne(name: string, scale: number, filled: number, goal: number): Promise<Buffer> {
  const w = BASE_W * scale;
  const h = BASE_H * scale;
  try {
    const photo = path.join(process.cwd(), "pass-model", name);
    const grid = Buffer.from(buildSvg(filled, goal, scale, true)); // scrim on (photo behind)
    return await sharp(photo)
      .resize(w, h, { fit: "cover" })
      .composite([{ input: grid, top: 0, left: 0 }])
      .png()
      .toBuffer();
  } catch {
    return sharp(Buffer.from(buildSvg(filled, goal, scale, false))).png().toBuffer();
  }
}

// Returns the 3 strip resolutions for a given number of filled stamps.
export async function stampStrips(
  filled: number,
  goal: number
): Promise<{ "strip.png": Buffer; "strip@2x.png": Buffer; "strip@3x.png": Buffer }> {
  const [s1, s2, s3] = await Promise.all([
    composeOne("strip.png", 1, filled, goal),
    composeOne("strip@2x.png", 2, filled, goal),
    composeOne("strip@3x.png", 3, filled, goal),
  ]);
  return { "strip.png": s1, "strip@2x.png": s2, "strip@3x.png": s3 };
}

// Google Wallet banner (1032×336): the stamp grid over the card colour or banner.
export async function stampHero(filled: number, goal: number, color: string, bannerUrl?: string | null): Promise<Buffer> {
  const grid = await sharp(Buffer.from(buildSvg(filled, goal, 2.33))).png().toBuffer();
  let base = sharp({ create: { width: 1032, height: 336, channels: 4, background: color } });
  if (bannerUrl) {
    try {
      const res = await fetch(bannerUrl);
      if (res.ok) base = sharp(Buffer.from(await res.arrayBuffer())).resize(1032, 336, { fit: "cover" });
    } catch {
      // keep the plain colour
    }
  }
  return base.composite([{ input: grid, gravity: "center" }]).png().toBuffer();
}
