import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { merchantSession, staffPinHash, staffSession } from "@/lib/linkSign";

export const runtime = "nodejs";

// Brute-force protection: after MAX_TRIES failed attempts within WINDOW, the IP
// is locked for LOCK. Counters live in the `login_attempts` table (Supabase), the
// only reliable shared storage in serverless (an in-memory variable would not
// survive between requests).
function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

// Counts this attempt BEFORE the PIN is checked, so parallel requests cannot
// slip past the limit. Refuses on a database error.
async function mayTry(ip: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin().rpc("register_login_attempt", { p_ip: ip });
  if (error) console.error("[LOGIN] limit check failed", error.message);
  return data === true;
}

// Connexion réussie → on efface le compteur de l'IP.
async function clearAttempts(ip: string): Promise<void> {
  try {
    await supabaseAdmin().from("login_attempts").delete().eq("ip", ip);
  } catch {
    /* non bloquant */
  }
}

// Valide le PIN et pose un cookie. Le middleware s'appuie dessus.
export async function POST(req: NextRequest) {
  const form = await req.formData();
  const pin = (form.get("pin") as string | null)?.trim();
  const next = (form.get("next") as string | null) || "/dashboard";
  const expected = process.env.MERCHANT_PIN;

  // internal paths only (no open redirect, including protocol-relative "//host")
  const safeNext = /^\/(?![\/\\])[^\\\t\r\n]*$/.test(next) ? next : "/dashboard";
  const ip = clientIp(req);

  // Trop d'essais ratés récents → on refuse, même si le PIN est bon.
  if (!(await mayTry(ip))) {
    const url = new URL("/login", req.url);
    url.searchParams.set("error", "locked");
    url.searchParams.set("next", safeNext);
    return NextResponse.redirect(url, 303);
  }

  const isAdmin = !!expected && pin === expected;
  let staff: { id: string; pin_hash: string } | null = null;
  if (!isAdmin && pin) {
    const { data } = await supabaseAdmin()
      .from("staff")
      .select("id,pin_hash")
      .eq("pin_hash", await staffPinHash(pin))
      .eq("active", true)
      .maybeSingle();
    staff = data;
  }

  if (!isAdmin && !staff) {
    const url = new URL("/login", req.url);
    url.searchParams.set("error", "1");
    url.searchParams.set("next", safeNext);
    return NextResponse.redirect(url, 303);
  }

  if (isAdmin) await clearAttempts(ip);
  else await supabaseAdmin().rpc("forgive_login_attempt", { p_ip: ip });
  const res = NextResponse.redirect(new URL(safeNext, req.url), 303);
  // The cookie holds an HMAC of the PIN, never the PIN itself.
  res.cookies.set("mpin", staff ? await staffSession(staff.id, staff.pin_hash) : await merchantSession(expected!), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // http in dev, https in prod
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: "/",
  });
  return res;
}
