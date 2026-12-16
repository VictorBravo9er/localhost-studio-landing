import {
  Clock,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { useEffect, useState } from "react";
import DemoBanner from "@/components/DemoBanner";
import { SITE_CONFIG } from "@/config/site";

interface MenuItem {
  id: string;
  name: string;
  category: "Thalis" | "Starters" | "Tea & Drinks";
  price: number;
  description: string;
  badge?: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: "ahom-thali",
    name: "Royal Ahom Duck & Bamboo Shoot Thali",
    category: "Thalis",
    price: 380,
    badge: "House Special",
    description:
      "Joha rice, slow-cooked duck with khorisa, mati mahor dal, pitika, and green chilli.",
  },
  {
    id: "masor-tenga",
    name: "Masor Tenga Fish Thali",
    category: "Thalis",
    price: 290,
    badge: "Popular",
    description:
      "Fresh river rohu in tangy ou-tenga tomato curry served with steamed Joha rice & bhaji.",
  },
  {
    id: "veg-assamese-thali",
    name: "Traditional Veg Khorisa Thali",
    category: "Thalis",
    price: 210,
    description:
      "Black gram dal, aloo pitika, seasonal greens, brinjal fry, and homemade chutney.",
  },
  {
    id: "pork-bamboo",
    name: "Smoked Pork with Bamboo Shoot",
    category: "Starters",
    price: 320,
    description:
      "Char-grilled Upper Assam style pork tossed with fermented bamboo shoot & ghost pepper.",
  },
  {
    id: "til-pitha-platter",
    name: "Til Pitha & Laru Platter",
    category: "Starters",
    price: 120,
    description:
      "Warm sticky rice rolls filled with black sesame and jaggery, served fresh.",
  },
  {
    id: "upper-assam-chai",
    name: "Sibsagar Orthodox & Malai Chai",
    category: "Tea & Drinks",
    price: 60,
    description:
      "Single-estate Upper Assam second-flush brew, served spiced or classic.",
  },
];

const CATEGORIES = ["All", "Thalis", "Starters", "Tea & Drinks"] as const;

export default function RestaurantDemoPage() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [cart, setCart] = useState<Record<string, number>>({
    "ahom-thali": 1,
  });

  useEffect(() => {
    document.title = "Ahom Kitchen · Sibsagar | Sample Demo · LocalHost Studio";
    window.scrollTo(0, 0);
  }, []);

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[id] ?? 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const filteredItems =
    category === "All"
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === category);

  const cartEntries = MENU_ITEMS.filter((item) => (cart[item.id] ?? 0) > 0);
  const totalAmount = cartEntries.reduce(
    (sum, item) => sum + item.price * (cart[item.id] ?? 0),
    0,
  );
  const totalCount = cartEntries.reduce(
    (sum, item) => sum + (cart[item.id] ?? 0),
    0,
  );

  const buildWhatsAppOrderUrl = () => {
    const lines =
      cartEntries.length > 0
        ? cartEntries
            .map(
              (item) =>
                `- ${cart[item.id]}x ${item.name} (₹${item.price * (cart[item.id] ?? 0)})`,
            )
            .join("\n")
        : "- Table / takeaway enquiry";
    const text = encodeURIComponent(
      `Hi Ahom Kitchen (Sample Demo), I'd like to order:\n${lines}\nTotal: ₹${totalAmount}`,
    );
    const digits = SITE_CONFIG.brand.whatsappNumber.replace(/\D/g, "");
    return `https://wa.me/${digits}?text=${text}`;
  };

  return (
    <div className="min-h-screen bg-[#FAF6ED] text-[#2C2520]">
      <DemoBanner activeDemo="restaurant" />

      <main className="mx-auto max-w-3xl px-4 pt-6 pb-28">
        {/* Hero Card */}
        <section className="rounded-2xl border border-[#D8CBB3] bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                <UtensilsCrossed className="size-3" />
                Assamese Kitchen &bull; Sibsagar
              </span>
              <h1 className="mt-3 font-serif text-3xl font-bold text-[#1E1A16]">
                Ahom Kitchen
              </h1>
              <p className="mt-1.5 text-sm text-[#5E554B]">
                Authentic Upper Assam thalis, bamboo-shoot specials, and fresh
                pitha—ready for dine-in or 30-minute WhatsApp pickup.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#EFE7D6] pt-4 text-xs text-[#5E554B] sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-amber-700" />
              <span>AT Road, near Rang Ghar Chariali, Sibsagar 785640</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="size-4 shrink-0 text-amber-700" />
              <span>Open Daily &bull; 11:00 AM – 10:00 PM</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={buildWhatsAppOrderUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              <MessageCircle className="size-4" />
              Order on WhatsApp
            </a>
            <a
              href={`tel:${SITE_CONFIG.brand.whatsappNumber}`}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D8CBB3] bg-[#FAF6ED] px-4 py-2.5 text-xs font-semibold text-[#2C2520] transition-colors hover:bg-[#F1E8D5]"
            >
              <Phone className="size-4" />
              Call for Table
            </a>
          </div>
        </section>

        {/* Category Filter */}
        <div
          className="mt-6 flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Menu categories"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => setCategory(cat)}
              className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                category === cat
                  ? "bg-[#1E1A16] text-[#FAF6ED]"
                  : "border border-[#D8CBB3] bg-white text-[#5E554B] hover:bg-[#F1E8D5]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu List */}
        <section className="mt-4 space-y-3" aria-label="Menu items">
          {filteredItems.map((item) => {
            const qty = cart[item.id] ?? 0;
            return (
              <div
                key={item.id}
                className="flex items-start justify-between gap-4 rounded-xl border border-[#E4D9C5] bg-white p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-base font-bold text-[#1E1A16]">
                      {item.name}
                    </h2>
                    {item.badge && (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5E554B]">
                    {item.description}
                  </p>
                  <p className="mt-2 text-sm font-bold text-[#1E1A16]">
                    ₹{item.price}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1)}
                      className="cursor-pointer rounded-lg border border-emerald-700 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-50"
                    >
                      + Add
                    </button>
                  ) : (
                    <div className="flex items-center rounded-lg border border-emerald-700 bg-emerald-50">
                      <button
                        type="button"
                        aria-label={`Remove one ${item.name}`}
                        onClick={() => updateQty(item.id, -1)}
                        className="cursor-pointer p-1.5 text-emerald-900 hover:bg-emerald-100"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="px-2 text-xs font-bold text-emerald-950">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Add one ${item.name}`}
                        onClick={() => updateQty(item.id, 1)}
                        className="cursor-pointer p-1.5 text-emerald-900 hover:bg-emerald-100"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      </main>

      {/* Sticky WhatsApp Order Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#D8CBB3] bg-white/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-amber-100 text-amber-900">
              <ShoppingBag className="size-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#1E1A16]">
                {totalCount} {totalCount === 1 ? "item" : "items"} &bull; ₹
                {totalAmount}
              </p>
              <p className="text-[11px] text-[#5E554B]">
                Pay via UPI or cash on pickup
              </p>
            </div>
          </div>

          <a
            href={buildWhatsAppOrderUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
          >
            <MessageCircle className="size-4" />
            Send Order
          </a>
        </div>
      </div>
    </div>
  );
}
