import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { currentActor } from "@/lib/currentActor";
import { loadDesign, type Design } from "@/lib/walletDesign";
import { ensureClass } from "@/lib/googleWallet";
import { getSettings } from "@/lib/settings";
import { baseUrl } from "@/lib/url";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if ((await currentActor())?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const f = await req.formData();
  const back = (msg: string) => NextResponse.redirect(new URL(`/dashboard/design?msg=${msg}`, req.url), 303);
  const db = supabaseAdmin();
  const old = await loadDesign();
  const color = String(f.get("color") || "");
  const next: Design & { id: number } = {
    id: 1,
    color: /^#[0-9a-fA-F]{6}$/.test(color) ? color : null,
    title: String(f.get("title") || "").trim().slice(0, 40) || null,
    how_text: String(f.get("how_text") || "").trim().slice(0, 300) || null,
    logo_url: old.logo_url ?? null,
    hero_url: f.get("remove_hero") ? null : old.hero_url ?? null,
  };

  for (const key of ["logo", "hero"] as const) {
    const file = f.get(key);
    if (!(file instanceof File) || !file.size) continue;
    if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 2_000_000) return back("image");
    // A new name each time, so Google does not keep the old image cached.
    const name = `${key}-${Date.now()}.${file.type === "image/png" ? "png" : "jpg"}`;
    const { error } = await db.storage.from("wallet").upload(name, await file.arrayBuffer(), { contentType: file.type });
    if (error) return back("error");
    next[`${key}_url`] = db.storage.from("wallet").getPublicUrl(name).data.publicUrl;
  }

  const { error } = await db.from("wallet_design").upsert(next);
  if (error) return back("error");
  try {
    await ensureClass(await getSettings(), await baseUrl(), { force: true });
  } catch (err) {
    console.error("[DESIGN] Google update failed", err);
    return back("google");
  }
  return back("ok");
}
