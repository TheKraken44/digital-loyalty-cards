import { supabaseAdmin } from "./supabase";
import { staffSession, verifyMerchantSession } from "./linkSign";

export type Actor = { role: "admin" | "staff"; name: string };

// Who owns this session cookie? Disabled staff are refused immediately.
export async function actorFromCookie(cookie: string | null | undefined): Promise<Actor | null> {
  if (!cookie) return null;
  if (await verifyMerchantSession(cookie)) return { role: "admin", name: "Admin" };
  const [kind, id] = cookie.split(".");
  if (kind !== "s" || !id) return null;
  const { data } = await supabaseAdmin()
    .from("staff")
    .select("name,pin_hash,active")
    .eq("id", id)
    .maybeSingle();
  if (!data?.active) return null;
  return (await staffSession(id, data.pin_hash)) === cookie ? { role: "staff", name: data.name } : null;
}
