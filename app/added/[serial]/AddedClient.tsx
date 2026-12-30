"use client";

import { useEffect, useRef, useState } from "react";

type Platform = "ios" | "android" | "other";

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "other";
}

// Stop polling after 10 minutes (e.g. an Android customer never adds an Apple pass).
const POLL_MS = 2000;
const POLL_MAX = (10 * 60 * 1000) / POLL_MS;

export default function AddedClient({
  name,
  serial,
  memberQr,
  statusUrl,
  appleUrl,
  googleUrl,
}: {
  name: string;
  serial: string;
  memberQr: string;
  statusUrl: string;
  appleUrl: string | null;
  googleUrl: string | null;
}) {
  const [added, setAdded] = useState(false);
  const [platform, setPlatform] = useState<Platform>("other");
  const appleLink = useRef<HTMLAnchorElement>(null);

  // On iPhone, open the Apple pass once (the signup tap counts as a user gesture).
  useEffect(() => {
    const p = detectPlatform();
    setPlatform(p);
    if (p !== "ios" || !appleUrl) return;
    const t = setTimeout(() => appleLink.current?.click(), 700);
    return () => clearTimeout(t);
  }, [appleUrl]);

  // Poll: registered=true as soon as the card has been added to Apple Wallet.
  useEffect(() => {
    if (added || !appleUrl) return;
    let ticks = 0;
    const id = setInterval(async () => {
      if (++ticks > POLL_MAX) return clearInterval(id);
      try {
        const r = await fetch(statusUrl, { cache: "no-store" });
        const j = await r.json();
        if (j.registered) {
          setAdded(true);
          clearInterval(id);
        }
      } catch {
        /* network: retry on the next tick */
      }
    }, POLL_MS);
    return () => clearInterval(id);
  }, [statusUrl, appleUrl, added]);

  if (added) {
    return (
      <div className="card ready" dir="rtl" lang="ar">
        <div style={{ fontSize: 64, lineHeight: 1 }}>✅</div>
        <h1 style={{ marginTop: 10 }}>تزادت الكارط!</h1>
        <h2>مرحبا {name}</h2>
        <p className="muted">
          كارط الوفاء دابا فـ Apple Wallet. ورّيها فكل حصة باش تاخد الطابع 🎲
        </p>
      </div>
    );
  }

  const apple = appleUrl && (
    <a key="apple" ref={appleLink} className="btn wallet-btn apple" href={appleUrl}>
      زيدها فـ Apple Wallet </a>
  );
  const google = googleUrl && (
    <a key="google" className="btn wallet-btn google" href={googleUrl}>
      زيدها فـ Google Wallet </a>
  );
  // Show the wallet that matches the phone first.
  const buttons = platform === "android" ? [google, apple] : [apple, google];

  return (
    <div className="card" dir="rtl" lang="ar">
      <div style={{ fontSize: 56, lineHeight: 1 }}>🎲</div>
      <h1 style={{ marginTop: 12 }}>كارط الوفاء ديالك واجدة</h1>
      <h2>مرحبا {name}</h2>
      <p className="muted">
        حضر 9 حصص، والعاشرة فابور. زيد الكارط للـWallet ديال تيليفونك، والطوابع كيتزادو بوحدهم.
      </p>
      <div className="spacer" />

      {appleUrl || googleUrl ? (
        <div className="wallet-buttons">{buttons}</div>
      ) : (
        <p className="muted">
          كارط الـWallet مازال ما متوفراش. طلب من المنظمين يزيدو ليك الطوابع.
        </p>
      )}

      {appleUrl && (
        <p className="muted" style={{ marginTop: 18, fontSize: 13 }}>
          فـiPhone، من بعد ما تتحل الكارط ورك على <strong>Add</strong> (أو Ajouter) الفوق. هاد الصفحة غادي تأكد بوحدها.
        </p>
      )}
      {googleUrl && (
        <p className="muted" style={{ marginTop: 8, fontSize: 13 }}>
          فـAndroid، ورك على <strong>زيدها فـ Google Wallet</strong> ومن بعد <strong>Save</strong> (أو حفظ).
        </p>
      )}

      <div className="spacer" />
      <p className="muted" style={{ fontSize: 13 }}>
        ما عندكش Wallet؟ دير screenshot للـQR ديال الكارط وورّيه فالحصة.
      </p>
      <div className="qr">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={memberQr} alt={`QR ديال الكارط، العضو ${serial}`} />
      </div>
      <p className="muted" style={{ fontSize: 12 }}>العضو <bdi>{serial}</bdi></p>
    </div>
  );
}
