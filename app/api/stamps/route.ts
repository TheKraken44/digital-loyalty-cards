import { NextRequest } from "next/server";
import { stampHero } from "@/lib/stampStrip";
import { loadDesign } from "@/lib/walletDesign";
import { getSettings } from "@/lib/settings";

export const runtime = "nodejs";

// Public: Google fetches this image for each card. It holds no member data.
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const [d, s] = await Promise.all([loadDesign(), getSettings()]);
  const goal = s.goal || 9;
  const n = Math.min(goal, Math.max(0, Math.floor(Number(q.get("n"))) || 0));
  const c = q.get("color") || "";
  const color = /^#[0-9a-fA-F]{6}$/.test(c) ? c : d.color || "#38204F";
  const png = await stampHero(n, goal, color, d.hero_url);
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=300" },
  });
}
