import BirthdayField from "@/app/_components/BirthdayField";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

// Customer signup: enter your details, get your loyalty card for Apple Wallet
// or Google Wallet (both are the same card, with the same stamps).
const ERRORS: Record<string, string> = {
  name: "كتب السمية والنسب (40 حرف على الأكثر).",
  birthday: "كتب تاريخ ازدياد صحيح، ولا خليه خاوي.",
  phone: "كتب نمرة تيليفون صحيحة، ولا خليها خاوية.",
};

export default async function Join({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const s = await getSettings();
  return (
    <div className="card" dir="rtl" lang="ar">
      <h1>🎲 مرحبا بيك!</h1>
      <h2>{s.resto_name} · كارط الوفاء</h2>
      <p className="muted" style={{ margin: "4px 0 16px" }}>
        حضر {s.goal} حصص، والحصة نمرة {s.goal + 1} <strong>فابور</strong>.
      </p>
      {error && (
        <p role="alert" style={{ color: "#ff9b9b", fontSize: 14, margin: "0 0 12px" }}>
          {ERRORS[error] ?? "وقع شي مشكل. عاود جرب."}
        </p>
      )}
      <form action="/api/join" method="POST">
        <input name="name" placeholder="السمية" required maxLength={40} autoComplete="given-name" />
        <input name="last_name" placeholder="النسب" required maxLength={40} autoComplete="family-name" />
        <BirthdayField />
        <input name="phone" placeholder="التيليفون (اختياري)" type="tel" maxLength={20} autoComplete="tel" />
        <p className="muted" style={{ fontSize: 12, margin: "2px 0 14px" }}>
          التيليفون وتاريخ الازدياد اختياريين: كيعاونونا نرجعو ليك الطوابع ونصيفطو ليك هدية فعيد ميلادك 🎁
        </p>
        <button type="submit">عطيني الكارط ديالي</button>
      </form>
      <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>
        ملي كتورك على “عطيني الكارط ديالي”، راك موافق على{" "}
        <a href="/cgu" target="_blank" rel="noopener">شروط الاستعمال</a>.
      </p>
    </div>
  );
}
