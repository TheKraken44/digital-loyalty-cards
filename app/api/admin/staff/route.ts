import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { currentActor } from "@/lib/currentActor";
import { staffPinHash } from "@/lib/linkSign";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if ((await currentActor())?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const f = await req.formData();
  const op = String(f.get("op") || "");
  const id = String(f.get("id") || "");
  const name = String(f.get("name") || "").trim().slice(0, 40);
  const pin = String(f.get("pin") || "").trim();
  const back = (msg: string) => NextResponse.redirect(new URL(`/dashboard/staff?msg=${msg}`, req.url), 303);
  const db = supabaseAdmin();
  const badPin = !/^\d{6}$/.test(pin) || pin === process.env.MERCHANT_PIN;
  let error: unknown = null;

  if (op === "create") {
    if (!name || name.toLowerCase() === "admin" || badPin) return back("invalid");
    ({ error } = await db.from("staff").insert({ name, pin_hash: await staffPinHash(pin) }));
  } else if (op === "pin") {
    if (badPin) return back("invalid");
    ({ error } = await db.from("staff").update({ pin_hash: await staffPinHash(pin) }).eq("id", id));
  } else if (op === "enable" || op === "disable") {
    ({ error } = await db.from("staff").update({ active: op === "enable" }).eq("id", id));
  }
  return back(error ? "error" : "ok");
}
