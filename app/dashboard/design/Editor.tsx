"use client";

import { useState } from "react";
import type { Design } from "@/lib/walletDesign";

/* eslint-disable @next/next/no-img-element */
export default function Editor({ design, name }: { design: Design; name: string }) {
  const [color, setColor] = useState(design.color || "#38204F");
  const [title, setTitle] = useState(design.title || `كارط الوفاء ${name}`);
  const [logo, setLogo] = useState(design.logo_url || "/logo.png");
  
  const [n, setN] = useState(3);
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
        <img src={`/api/stamps?n=${n}&color=${encodeURIComponent(color)}`} alt="" style={{ display: "block", width: "100%" }} />
      </div>
      <label style={{ display: "block", textAlign: "center", marginBottom: 16 }}>
        Preview: {n}/9 <input type="range" min={0} max={9} value={n} onChange={(e) => setN(Number(e.target.value))} />
      </label>

      <div className="panel">
        <form action="/api/admin/wallet-design" method="POST" encType="multipart/form-data" style={{ display: "grid", gap: 10 }}>
          <label>Background colour <input type="color" name="color" value={color} onChange={(e) => setColor(e.target.value)} /></label>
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
