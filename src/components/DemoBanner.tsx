import { ArrowLeft, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { SITE_CONFIG } from "@/config/site";

interface DemoBannerProps {
  activeDemo: "restaurant" | "clinic" | "shop";
}

const DEMO_TABS = [
  { id: "restaurant", label: "Restaurant", to: "/demos/restaurant" },
  { id: "clinic", label: "Clinic", to: "/demos/clinic" },
  { id: "shop", label: "Shop", to: "/demos/shop" },
] as const;

export default function DemoBanner({ activeDemo }: DemoBannerProps) {
  return (
    <div className="sticky top-0 z-50 border-b border-amber-500/30 bg-[#1A1917] px-3 py-2 text-[#F2E7CB]">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link
            to="/#portfolio"
            className="inline-flex items-center gap-1 rounded border border-[#4F4B42] bg-[#282622] px-2 py-1 text-[11px] text-[#F2E7CB] transition-colors hover:border-[#D4AF37]"
          >
            <ArrowLeft className="size-3" />
            <span>Studio</span>
          </Link>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#D4AF37]">
            <Sparkles className="size-3" />
            Sample Demo &middot; {SITE_CONFIG.brand.name}
          </span>
        </div>

        <nav
          aria-label="Sample site demos"
          className="flex items-center gap-1 text-[11px]"
        >
          {DEMO_TABS.map((tab) => {
            const isActive = tab.id === activeDemo;
            return (
              <Link
                key={tab.id}
                to={tab.to}
                className={`rounded px-2 py-1 transition-colors ${
                  isActive
                    ? "bg-[#D4AF37] font-semibold text-[#1A1917]"
                    : "text-[#C9C0A9] hover:bg-[#282622] hover:text-[#F2E7CB]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
