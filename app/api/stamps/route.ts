import { NextRequest } from "next/server";
import { renderHero, LAYOUTS, PATTERNS } from "@/lib/hero";
import { loadDesign } from "@/lib/walletDesign";
import { getSettings } from "@/lib/settings";

export const runtime = "nodejs";

// Public: Google fetches this image for each card. It holds no member data.
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const [d, s] = await Promise.all([loadDesign(), getSettings()]);
  const goal = s.goal || 9;
  const n = Math.min(goal, Math.max(0, Math.floor(Number(q.get("n"))) || 0));
  const hex = (v: string | null) => (v && /^#[0-9a-fA-F]{6}$/.test(v) ? v : null);
  const one = (v: string | null | undefined, list: string[]) => (v && list.includes(v) ? v : list[0]);
  const png = await renderHero(
    n,
    goal,
    {
      color: hex(q.get("color")) || d.color || "#38204F",
      accent: hex(q.get("accent")) || d.accent || "#A98BC9",
      layout: one(q.get("layout") || d.layout, LAYOUTS),
      pattern: one(q.get("pattern") || d.pattern, PATTERNS),
    },
    d.hero_url
  );
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=300" },
  });
}
