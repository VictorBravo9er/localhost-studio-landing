import {
  Check,
  Copy,
  Globe,
  MapPin,
  MessageCircle,
  QrCode,
  ShoppingBag,
} from "lucide-react";
import { useEffect, useState } from "react";
import DemoBanner from "@/components/DemoBanner";
import { SITE_CONFIG } from "@/config/site";

type Lang = "en" | "as";

interface ProductItem {
  id: string;
  name: Record<Lang, string>;
  category: Record<Lang, string>;
  price: number;
  detail: Record<Lang, string>;
}

const PRODUCTS: ProductItem[] = [
  {
    id: "muga-mekhela",
    name: {
      en: "Pure Golden Muga Mekhela Sador",
      as: "খাঁটি সোণালী মুগা মেখেলা চাদৰ",
    },
    category: { en: "Handloom", as: "তাঁতশাল" },
    price: 12500,
    detail: {
      en: "Handwoven in Sualkuchi with traditional Kaziranga motifs. Silk Mark certified.",
      as: "শুৱালকুছিৰ পৰম্পৰাগত কাজিৰঙা ডিজাইনেৰে হাতেবোৱা। ছিল্ক মাৰ্ক প্ৰমাণিত।",
    },
  },
  {
    id: "eri-shawl",
    name: {
      en: "Natural Eri Peace Silk Shawl",
      as: "প্ৰাকৃতিক এৰী ৰেচমৰ চাদৰ",
    },
    category: { en: "Winter Weaves", as: "শীতৰ বস্ত্ৰ" },
    price: 3400,
    detail: {
      en: "Warm, breathable, and soft unbleached Eri silk—ideal for gifting.",
      as: "উমাল আৰু কোমল এৰী সূতাৰে বোৱা, উপহাৰৰ বাবে উৎকৃষ্ট।",
    },
  },
  {
    id: "bell-metal-horai",
    name: {
      en: "Sarthebari Bell Metal Xorai (Medium)",
      as: "সৰ্থেবাৰীৰ কাঁহৰ শৰাই (মজলীয়া)",
    },
    category: { en: "Crafts", as: "হস্তশিল্প" },
    price: 2200,
    detail: {
      en: "Handcrafted traditional Assamese bell metal Xorai for home & ceremonies.",
      as: "ঘৰ আৰু মাংগলিক অনুষ্ঠানৰ বাবে হাতেৰে নিৰ্মিত অসমীয়া কাঁহৰ শৰাই।",
    },
  },
  {
    id: "assam-tea-box",
    name: {
      en: "Jorhat Orthodox & CTC Heritage Box",
      as: "যোৰহাট অৰ্থডক্স আৰু চিটিচি চাহৰ বাকচ",
    },
    category: { en: "Tea & Gifts", as: "চাহ আৰু উপহাৰ" },
    price: 850,
    detail: {
      en: "Two 250g vacuum-sealed tins from Upper Assam estates.",
      as: "উজনি অসমৰ বাগিচাৰ পৰা ২টা ২৫০ গ্ৰামৰ টিনৰ বিশেষ পেকেট।",
    },
  },
];

const COPY = {
  en: {
    badge: "Handloom & Gifts • Jorhat",
    title: "Muga Loom & Craft House",
    subtitle:
      "Authentic Assamese handloom weaves, Sarthebari crafts, and estate tea boxes. Order directly on WhatsApp and pay via UPI.",
    location: "Gar-Ali, near KB Road, Jorhat 785001",
    upiLabel: "UPI Payment ID (Demo)",
    orderBtn: "Enquire / Order on WhatsApp",
    upiBtn: "Pay via UPI",
    copied: "Copied",
    copy: "Copy UPI ID",
    langLabel: "অসমীয়া",
  },
  as: {
    badge: "তাঁতশাল আৰু হস্তশিল্প • যোৰহাট",
    title: "মুগা লুম এণ্ড ক্ৰাফ্ট হাউচ",
    subtitle:
      "খাঁটি অসমীয়া তাঁতশালৰ কাপোৰ, সৰ্থেবাৰীৰ কাঁহ-পিতল আৰু চাহৰ উপহাৰ। হোৱাটছএপত অৰ্ডাৰ কৰক আৰু UPI-ৰে পেমেণ্ট কৰক।",
    location: "গড়আলি, কেবি ৰোডৰ ওচৰত, যোৰহাট ৭৮৫০০১",
    upiLabel: "UPI পেমেণ্ট আইডি (নমুনা)",
    orderBtn: "হোৱাটছএপত অৰ্ডাৰ কৰক",
    upiBtn: "UPI-ৰে পেমেণ্ট কৰক",
    copied: "কপি হ'ল",
    copy: "UPI আইডি কপি কৰক",
    langLabel: "English",
  },
} as const;

export default function ShopDemoPage() {
  const [lang, setLang] = useState<Lang>("en");
  const [selectedProduct, setSelectedProduct] = useState<ProductItem>(
    PRODUCTS[0],
  );
  const [copiedUpi, setCopiedUpi] = useState(false);

  const demoUpiId = "mugacraft.demo@okaxis";
  const t = COPY[lang];

  useEffect(() => {
    document.title =
      "Muga Loom & Craft House · Jorhat | Sample Demo · LocalHost Studio";
    window.scrollTo(0, 0);
  }, []);

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(demoUpiId).catch(() => {});
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 1800);
  };

  const buildWhatsAppUrl = (product: ProductItem) => {
    const text = encodeURIComponent(
      `Hi Muga Loom & Craft House (Sample Demo), I'm interested in: ${product.name[lang]} (₹${product.price.toLocaleString("en-IN")}). Please share availability & delivery details.`,
    );
    const digits = SITE_CONFIG.brand.whatsappNumber.replace(/\D/g, "");
    return `https://wa.me/${digits}?text=${text}`;
  };

  const upiIntentUrl = `upi://pay?pa=${demoUpiId}&pn=Muga%20Loom%20Craft%20House&am=${selectedProduct.price}&cu=INR&tn=${encodeURIComponent(selectedProduct.name.en)}`;

  return (
    <div className="min-h-screen bg-[#FBF8F3] text-[#2B2118]">
      <DemoBanner activeDemo="shop" />

      <main className="mx-auto max-w-3xl px-4 pt-6 pb-16">
        {/* Storefront Header */}
        <section className="rounded-2xl border border-[#DFD2BE] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-900">
              <ShoppingBag className="size-3" />
              {t.badge}
            </span>

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === "en" ? "as" : "en"))}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DFD2BE] bg-[#FBF8F3] px-3 py-1.5 text-xs font-semibold text-[#2B2118] transition-colors hover:bg-[#F3ECE0]"
            >
              <Globe className="size-3.5 text-rose-800" />
              {t.langLabel}
            </button>
          </div>

          <h1 className="mt-3 font-serif text-3xl font-bold text-[#1E1610]">
            {t.title}
          </h1>
          <p className="mt-1.5 text-sm text-[#5C4E41]">{t.subtitle}</p>

          <div className="mt-4 flex items-center gap-2 border-t border-[#F0E8DA] pt-3 text-xs text-[#5C4E41]">
            <MapPin className="size-4 shrink-0 text-rose-800" />
            <span>{t.location}</span>
          </div>
        </section>

        {/* Product Grid */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PRODUCTS.map((product) => {
            const isSelected = selectedProduct.id === product.id;
            return (
              <article
                key={product.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                  isSelected
                    ? "border-rose-800 bg-rose-50/40"
                    : "border-[#DFD2BE] bg-white hover:border-rose-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                  className="cursor-pointer text-left"
                >
                  <span className="text-[10px] font-semibold tracking-wider text-rose-800 uppercase">
                    {product.category[lang]}
                  </span>
                  <h2 className="mt-1 font-serif text-base font-bold text-[#1E1610]">
                    {product.name[lang]}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C4E41]">
                    {product.detail[lang]}
                  </p>
                </button>

                <div className="mt-4 flex items-center justify-between border-t border-[#F0E8DA] pt-3">
                  <span className="text-sm font-bold text-[#1E1610]">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>
                  <a
                    href={buildWhatsAppUrl(product)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
                  >
                    <MessageCircle className="size-3.5" />
                    WhatsApp
                  </a>
                </div>
              </article>
            );
          })}
        </section>

        {/* UPI & WhatsApp Checkout Card */}
        <section className="mt-6 rounded-2xl border border-[#DFD2BE] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold text-rose-800 uppercase">
                {t.upiLabel}
              </p>
              <h2 className="mt-0.5 font-serif text-lg font-bold text-[#1E1610]">
                {selectedProduct.name[lang]} &bull; ₹
                {selectedProduct.price.toLocaleString("en-IN")}
              </h2>
            </div>
            <QrCode className="size-6 text-rose-800" />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E7DCCB] bg-[#FBF8F3] px-3 py-2">
            <span className="text-xs font-medium text-[#2B2118]">
              {demoUpiId}
            </span>
            <button
              type="button"
              onClick={handleCopyUpi}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-rose-900 hover:underline"
            >
              {copiedUpi ? (
                <>
                  <Check className="size-3.5 text-emerald-700" />
                  {t.copied}
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  {t.copy}
                </>
              )}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={upiIntentUrl}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#2B2118] bg-[#2B2118] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#3F3124]"
            >
              {t.upiBtn}
            </a>
            <a
              href={buildWhatsAppUrl(selectedProduct)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              <MessageCircle className="size-4" />
              {t.orderBtn}
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
