import { supabaseAdmin } from "./supabase";

export type Design = { color?: string | null; title?: string | null; how_text?: string | null; logo_url?: string | null; hero_url?: string | null };

export async function loadDesign(): Promise<Design> {
  try {
    const { data } = await supabaseAdmin().from("wallet_design").select("*").eq("id", 1).maybeSingle();
    return data ?? {};
  } catch {
    return {};
  }
}
