import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const MSG: Record<string, string> = {
  ok: "Saved ✓",
  invalid: "Name required, and the PIN must be 6 digits (not the admin PIN).",
  error: "Not saved. This PIN may already be used.",
};

export default async function Staff({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  const { data, error } = await supabaseAdmin().from("staff").select("id,name,active").order("created_at");

  return (
    <div className="content-narrow">
      <div className="page-head">
        <div className="page-title">Staff</div>
      </div>
      {error && <div className="note warn">Run the staff SQL file in Supabase first.</div>}
      {msg && MSG[msg] && <div className={msg === "ok" ? "note ok" : "note warn"}>{MSG[msg]}</div>}

      <div className="panel">
        <div className="panel-title">New staff member</div>
        <form action="/api/admin/staff" method="POST">
          <input type="hidden" name="op" value="create" />
          <input name="name" placeholder="Name" required maxLength={40} />
          <input name="pin" placeholder="6-digit PIN" inputMode="numeric" pattern="[0-9]{6}" required />
          <button type="submit">Add</button>
        </form>
      </div>

      {(data ?? []).map((s) => (
        <div key={s.id} className="panel">
          <div className="panel-title">{s.name} {s.active ? "" : "· disabled"}</div>
          <form action="/api/admin/staff" method="POST" style={{ display: "flex", gap: 8 }}>
            <input type="hidden" name="op" value="pin" />
            <input type="hidden" name="id" value={s.id} />
            <input name="pin" placeholder="New PIN" inputMode="numeric" pattern="[0-9]{6}" required />
            <button type="submit" className="s-ghost">Change PIN</button>
          </form>
          <form action="/api/admin/staff" method="POST" style={{ marginTop: 8 }}>
            <input type="hidden" name="id" value={s.id} />
            <input type="hidden" name="op" value={s.active ? "disable" : "enable"} />
            <button type="submit" className="s-ghost">{s.active ? "Disable" : "Enable"}</button>
          </form>
        </div>
      ))}
    </div>
  );
}
