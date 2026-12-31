"use client";

import { useState } from "react";
import type { Design } from "@/lib/walletDesign";

/* eslint-disable @next/next/no-img-element */
export default function Editor({ design, name }: { design: Design; name: string }) {
  const [color, setColor] = useState(design.color || "#38204F");
  const [title, setTitle] = useState(design.title || `كارط الوفاء ${name}`);
  const [logo, setLogo] = useState(design.logo_url || "/logo.png");
  
  const [n, setN] = useState(3);
  const [accent, setAccent] = useState(design.accent || "#A98BC9");
  const [layout, setLayout] = useState(design.layout || "rows");
  const [pattern, setPattern] = useState(design.pattern || "none");
  const stamps = (l: string, p: string, count: number) =>
    `/api/stamps?n=${count}&layout=${l}&pattern=${p}&color=${encodeURIComponent(color)}&accent=${encodeURIComponent(accent)}`;
  const choices = (name: string, list: [string, string][], value: string, set: (v: string) => void, src: (v: string) => string) => (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
      <input type="hidden" name={name} value={value} />
      {list.map(([v, label]) => (
        <button type="button" key={v} className="s-ghost" onClick={() => set(v)} style={{ padding: 4, border: v === value ? "3px solid #A98BC9" : undefined }}>
          <img src={src(v)} alt="" style={{ width: "100%", borderRadius: 8 }} />
          {label}
        </button>
      ))}
    </div>
  );
  const pick = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) set(URL.createObjectURL(file));
  };
  // Google picks black or white text from the background; same idea here.
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const ink = r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#111" : "#fff";

  return (
    <>
      <div style={{ background: color, color: ink, borderRadius: 20, overflow: "hidden", maxWidth: 340, margin: "0 auto 20px" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", padding: 16 }}>
          <img src={logo} alt="" width={40} height={40} style={{ borderRadius: "50%", objectFit: "cover" }} />
          <span>{name}</span>
        </div>
        <div dir="auto" style={{ padding: "0 16px", fontSize: 22 }}>{title}</div>
        <div style={{ padding: 16 }}>الطوابع<br /><strong>{n}/9</strong></div>
        <div style={{ background: "#fff", color: "#111", width: 120, height: 120, margin: "0 auto 16px", display: "grid", placeItems: "center", borderRadius: 12 }}>QR</div>
        <img src={stamps(layout, pattern, n)} alt="" style={{ display: "block", width: "100%" }} />
      </div>
      <label style={{ display: "block", textAlign: "center", marginBottom: 16 }}>
        Preview: {n}/9 <input type="range" min={0} max={9} value={n} onChange={(e) => setN(Number(e.target.value))} />
      </label>

      <div className="panel">
        <form action="/api/admin/wallet-design" method="POST" encType="multipart/form-data" style={{ display: "grid", gap: 10 }}>
          <label>Background colour <input type="color" name="color" value={color} onChange={(e) => setColor(e.target.value)} /></label>
          <div>Ready colours</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {[["#38204F", "#A98BC9"], ["#2A1446", "#D4AF5F"], ["#17392C", "#C8D96A"], ["#0B4EA2", "#FFD23F"], ["#2C1A12", "#E8B98A"], ["#111215", "#C6FF2E"], ["#A3154A", "#FF9BBB"]].map(([a, b]) => (
              <button type="button" key={a} aria-label={`${a} ${b}`} onClick={() => { setColor(a); setAccent(b); }}
                style={{ width: 44, height: 32, borderRadius: 8, border: 0, background: `linear-gradient(90deg, ${a} 50%, ${b} 50%)` }} />
            ))}
          </div>
          <label>Stamp colour <input type="color" name="accent" value={accent} onChange={(e) => setAccent(e.target.value)} /></label>
          <div>Stamps</div>
          {choices("layout", [["rows", "Rows"], ["path", "Path"], ["ring", "Circle"]], layout, setLayout, (v) => stamps(v, pattern, 4))}
          <div>Pattern</div>
          {choices("pattern", [["none", "None"], ["dots", "Dots"], ["stripes", "Stripes"], ["waves", "Waves"]], pattern, setPattern, (v) => stamps(layout, v, 0))}
          <label>Card title <input name="title" dir="auto" maxLength={40} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label>Logo (square, 660×660 or more) <input type="file" name="logo" accept="image/png,image/jpeg" onChange={pick(setLogo)} /></label>
          <label>Banner (1032×336) <input type="file" name="hero" accept="image/png,image/jpeg" /></label>
          {design.hero_url && <label><input type="checkbox" name="remove_hero" /> Remove banner</label>}
          <label>“How it works” text <textarea name="how_text" dir="auto" maxLength={300} defaultValue={design.how_text || ""} /></label>
          <button type="submit">Save</button>
        </form>
      </div>
    </>
  );
}
