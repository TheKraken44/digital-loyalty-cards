import sharp from "sharp";

export type HeroStyle = { color: string; accent: string; layout: string; pattern: string };
export const LAYOUTS = ["rows", "path", "ring"];
export const PATTERNS = ["none", "dots", "stripes", "waves"];

const W = 1032, H = 336;
const TILES: Record<string, string> = {
  dots: `<circle cx="20" cy="20" r="4" fill="#fff" opacity=".14"/>`,
  stripes: `<path d="M-10 50L50 -10M10 70L70 10" stroke="#fff" stroke-width="9" opacity=".08"/>`,
  waves: `<path d="M0 20q10-12 20 0t20 0" fill="none" stroke="#fff" stroke-width="2.5" opacity=".16"/>`,
};

function svg(n: number, goal: number, s: HeroStyle): string {
  const out: string[] = [];
  if (TILES[s.pattern]) {
    out.push(`<defs><pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse">${TILES[s.pattern]}</pattern></defs><rect width="${W}" height="${H}" fill="url(#p)"/>`);
  }
  const die = (x: number, y: number, r: number) => {
    const a = r * 1.15, d = a * 0.27;
    out.push(`<rect x="${x - a / 2}" y="${y - a / 2}" width="${a}" height="${a}" rx="${a * 0.2}" fill="#F5F0E8"/>`);
    for (const [i, j] of [[-d, -d], [d, -d], [0, 0], [-d, d], [d, d]])
      out.push(`<circle cx="${x + i}" cy="${y + j}" r="${a * 0.085}" fill="${s.color}"/>`);
  };
  const slot = (x: number, y: number, r: number, i: number) => {
    out.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${i < n ? s.accent : s.color}" stroke="${s.accent}" stroke-width="5"/>`);
    if (i < n) die(x, y, r);
  };

  if (s.layout === "ring") {
    const r = 125, c = 2 * Math.PI * r;
    out.push(`<circle cx="516" cy="168" r="${r}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="30"/>`);
    out.push(`<circle cx="516" cy="168" r="${r}" fill="none" stroke="${s.accent}" stroke-width="30" stroke-dasharray="${(c * n) / goal} ${c}" transform="rotate(-90 516 168)"/>`);
    die(516, 168, 85);
  } else if (s.layout === "path") {
    const pts = Array.from({ length: goal }, (_, i) => [70 + (i * (W - 140)) / Math.max(1, goal - 1), [220, 130, 200, 100, 180][i % 5]]);
    const line = (p: number[][], colour: string, extra = "") =>
      p.length > 1 && out.push(`<polyline points="${p.map((q) => q.join(",")).join(" ")}" fill="none" stroke="${colour}" stroke-width="9" ${extra}/>`);
    line(pts, "#fff", `stroke-opacity=".3" stroke-dasharray="4 16"`);
    line(pts.slice(0, n), s.accent);
    pts.forEach(([x, y], i) => slot(x, y, 42, i));
  } else {
    const cols = Math.ceil(goal / 2);
    for (let i = 0; i < goal; i++) {
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, goal - row * cols);
      slot(W / 2 + (i - row * cols - (inRow - 1) / 2) * 170, 95 + row * 145, 62, i);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${out.join("")}</svg>`;
}

// The Google Wallet banner: stamps over the card colour or the uploaded image.
export async function renderHero(n: number, goal: number, s: HeroStyle, bannerUrl?: string | null): Promise<Buffer> {
  let base = sharp({ create: { width: W, height: H, channels: 4, background: s.color } });
  if (bannerUrl) {
    try {
      const res = await fetch(bannerUrl);
      if (res.ok) base = sharp(Buffer.from(await res.arrayBuffer())).resize(W, H, { fit: "cover" });
    } catch {
      // keep the plain colour
    }
  }
  return base.composite([{ input: Buffer.from(svg(n, goal, s)) }]).png().toBuffer();
}
