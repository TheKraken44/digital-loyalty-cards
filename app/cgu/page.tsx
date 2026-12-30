import Link from "next/link";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "شروط الاستعمال — كارط الوفاء" };

const h2: React.CSSProperties = {
  fontFamily: "var(--font-display), serif",
  fontSize: 18,
  fontWeight: 700,
  color: "var(--cream)",
  textTransform: "none",
  textAlign: "start",
  margin: "28px 0 8px",
};

// Template terms of use — review and adapt them to your business and local law.
export default async function Terms() {
  const s = await getSettings();
  const shop = s.resto_name;
  return (
    <main dir="rtl" lang="ar" style={{ maxWidth: 700, margin: "0 auto", padding: "44px 22px 90px", lineHeight: 1.65 }}>
      <Link href="/join" style={{ color: "var(--copper)", fontSize: 14, textDecoration: "none" }}>
        → رجوع
      </Link>

      <h1 style={{ fontFamily: "var(--font-display), serif", fontSize: 28, fontWeight: 800, color: "var(--cream)", textAlign: "start", margin: "16px 0 4px", textTransform: "none" }}>
        شروط الاستعمال </h1>
      <p className="muted" style={{ marginBottom: 10 }}>
        كارط الوفاء الرقمية ديال <strong>{shop}</strong>.
      </p>

      <h2 style={h2}>1. الهدف</h2>
      <p className="muted">
        هاد الشروط كتنظم استعمال كارط الوفاء ديال {shop} فـ Apple Wallet ولا Google Wallet. ملي كتزيد الكارط، راك قابل هاد الشروط.
      </p>

      <h2 style={h2}>2. التواصل</h2>
      <p className="muted">
        الكارط كيقدمها {shop}.{" "}
        {s.instagram ? (
          <>
            تواصل معانا برسالة فـ{" "}
            <a href={s.instagram} target="_blank" rel="noopener">Instagram</a>
            {s.phone ? <> ولا بالتيليفون <bdi>{s.phone}</bdi></> : null}.
          </>
        ) : s.phone ? (
          <>تواصل معانا فالتيليفون <bdi>{s.phone}</bdi>.</>
        ) : (
          <>تواصل معانا فشي حصة.</>
        )}
      </p>

      <h2 style={h2}>3. برنامج الوفاء</h2>
      <p className="muted">
        كل حصة حضرتي ليها كتعطيك طابع، وكيزيدو المنظمين. ملي تجمع {s.goal} طوابع، الحصة الجاية فابور. الطوابع ما عندهاش قيمة مالية وما كتحولش وما كتبدلش وما كتردش. {shop} يقدر يبدل البرنامج ولا يوقفو فأي وقت.
      </p>

      <h2 style={h2}>4. المعلومات اللي كنجمعو وعلاش</h2>
      <p className="muted">
        فالتسجيل كناخدو السمية والنسب، وإلى بغيتي تاريخ الازدياد والتيليفون. كنستعملوهم غير باش نسيرو الكارط، نصيفطو التحديثات والإشعارات (الطوابع، العروض، عيد الميلاد)، ونعرفوك إلى ضاعت ليك الكارط. ما كنبيعوهمش وما كنعطيوهمش لشي طرف آخر للإشهار.
      </p>

      <h2 style={h2}>5. الإشعارات</h2>
      <p className="muted">
        التحديثات والإشعارات كيوصلو فابور عبر Apple Wallet ولا Google Wallet. تقدر توقفهم من إعدادات الكارط، ولا تمسح الكارط من تيليفونك.
      </p>

      <h2 style={h2}>6. مدة حفظ المعلومات</h2>
      <p className="muted">
        المعلومات كتبقى محفوظة مادام الكارط خدامة، ومن بعد كتمسح إلى طلبتي ولا من بعد مدة طويلة بلا استعمال، مع احترام الآجال القانونية.
      </p>

      <h2 style={h2}>7. الحقوق ديالك</h2>
      <p className="muted">
        تقدر تطلب تشوف المعلومات ديالك ولا تصححها ولا تمسحها، ولا تعارض استعمالها، بالتواصل معانا. وتقدر حتى تتاصل بالهيئة المكلفة بحماية المعطيات الشخصية.
      </p>

      <h2 style={h2}>8. Apple Wallet و Google Wallet</h2>
      <p className="muted">
        الكارط خدامة داخل Apple Wallet ولا Google Wallet، واللي عندهم الشروط ديالهم. {shop} ما مسؤولش على هاد الخدمات ولا على تيليفون الزبون.
      </p>

      <h2 style={h2}>9. المسؤولية</h2>
      <p className="muted">
        الخدمة كتقدم كيف ما هي. {shop} ما مسؤولش على توقف مؤقت، ولا على إشعار ما وصلش (Apple وGoogle ما كيضمنوش الوصول)، ولا على طوابع ضاعو بسبب سوء الاستعمال.
      </p>

      <h2 style={h2}>10. تغيير الشروط</h2>
      <p className="muted">
        هاد الشروط تقدر تتبدل فأي وقت. النسخة المعتمدة هي اللي منشورة فهاد الصفحة وقت استعمال الكارط.
      </p>
    </main>
  );
}
