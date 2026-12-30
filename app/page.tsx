import QRCode from "qrcode";
import { baseUrl } from "@/lib/url";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

// Counter page: shows the QR code customers scan to get their card (→ /join).
export default async function Home() {
  const base = await baseUrl();
  const s = await getSettings();
  const joinUrl = `${base}/join`;
  const qr = await QRCode.toDataURL(joinUrl, { margin: 1, width: 440 });

  return (
    <div className="card" dir="rtl" lang="ar">
      <h1>🎲 {s.resto_name}</h1>
      <h2>كارط الوفاء</h2>
      <p className="muted">
        سكاني هاد الـQR باش تزيد كارط الوفاء فـ Apple Wallet ولا Google Wallet. حضر {s.goal} حصص، والحصة نمرة {s.goal + 1} فابور!
      </p>
      <div className="qr">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt="QR ديال التسجيل" />
      </div>
      <p className="muted">
        ولا دخل لـ: <span className="copper">{joinUrl}</span>
      </p>
    </div>
  );
}
