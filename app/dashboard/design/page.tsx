import { loadDesign } from "@/lib/walletDesign";
import { getSettings } from "@/lib/settings";
import Editor from "./Editor";

export const dynamic = "force-dynamic";

const MSG: Record<string, string> = {
  ok: "Saved ✓ Cards update in Google Wallet.",
  image: "Images must be PNG or JPG, under 2 MB.",
  error: "Not saved. Did you run the design SQL file in Supabase?",
  google: "Saved, but Google refused the update. Check the Vercel logs.",
};

export default async function DesignPage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  const [d, s] = await Promise.all([loadDesign(), getSettings()]);
  return (
    <div className="content-narrow">
      <div className="page-head">
        <div className="page-title">Card design</div>
      </div>
      {msg && MSG[msg] && <div className={msg === "ok" ? "note ok" : "note warn"}>{MSG[msg]}</div>}
      <Editor design={d} name={s.resto_name} />
    </div>
  );
}
