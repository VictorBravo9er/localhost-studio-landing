import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Loader2,
  MapPin,
  MessageCircle,
  Sparkles,
  Store,
  Terminal,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import InboundIntakeForm from "@/components/InboundIntakeForm";
import ThemeToggle from "@/components/ThemeToggle";
import { SITE_CONFIG } from "@/config/site";
import {
  getPublishedPortfolioItems,
  type PortfolioItemRecord,
} from "@/lib/services/portfolio";

export default function HomePage() {
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItemRecord[]>(
    [],
  );
  const [loadingPortfolio, setLoadingPortfolio] = useState(true);
  const [portfolioError, setPortfolioError] = useState<string | null>(null);
  const [isDesktopNavOpen, setIsDesktopNavOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadPortfolio() {
      setLoadingPortfolio(true);
      const res = await getPublishedPortfolioItems();
      if (!active) return;
      if (res.success && res.data) {
        setPortfolioItems(res.data);
        setPortfolioError(null);
      } else {
        setPortfolioError(res.error ?? "Failed to load portfolio items.");
      }
      setLoadingPortfolio(false);
    }
    loadPortfolio();
    return () => {
      active = false;
    };
  }, []);
  const scrollToSection = (targetId: string) => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (targetId === "#") {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
      return;
    }

    const el = document.querySelector(targetId);
    if (!el) return;

    el.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <div className="min-h-screen">
      {/* Top Header */}
      <header className="sticky top-0 z-50 border-b border-(--border-subtle) bg-(--bg-canvas)/85 backdrop-blur-md">
        <div className="flex w-full flex-col gap-2.5 px-4 py-3 sm:px-6 md:h-16 md:py-0 lg:px-8">
          <div className="flex min-h-12 w-full items-center justify-between gap-4 md:min-h-16">
            <button
              type="button"
              onClick={() => scrollToSection("#")}
              className="group flex w-fit cursor-pointer items-center gap-2.5"
            >
              <span className="inline-flex items-center gap-1.5 rounded-md border border-(--border-line) bg-(--bg-card) px-2.5 py-1 font-mono text-xs font-semibold text-(--text-primary)">
                <Terminal className="size-3.5 text-[#B8860B]" />
                <span>{SITE_CONFIG.brand.promptPrefix}</span>
                <span
                  className="inline-block h-3.5 w-1.5 animate-pulse bg-[#B8860B]"
                  aria-hidden="true"
                />
              </span>
              <span className="font-serif text-lg font-bold tracking-tight text-(--text-primary)">
                {SITE_CONFIG.brand.name}
              </span>
            </button>

            <ThemeToggle />
          </div>

          {/* Mobile Navigation (listed under logo) */}
          <nav
            aria-label="Mobile navigation"
            className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-medium tracking-wider text-(--text-secondary) uppercase md:hidden"
          >
            <button
              type="button"
              onClick={() => scrollToSection("#differentiators")}
              className="cursor-pointer transition-colors hover:text-(--text-primary)"
            >
              Why Local
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("#packages")}
              className="cursor-pointer transition-colors hover:text-(--text-primary)"
            >
              Packages
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("#portfolio")}
              className="cursor-pointer transition-colors hover:text-(--text-primary)"
            >
              Portfolio
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("#team")}
              className="cursor-pointer transition-colors hover:text-(--text-primary)"
            >
              Founders
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("#intake")}
              className="cursor-pointer transition-colors hover:text-(--text-primary)"
            >
              Project Intake
            </button>
          </nav>
        </div>
      </header>

      {/* Desktop navigation revealed by the circular right-edge trigger */}
      <div className="fixed top-1/2 right-4 z-40 hidden -translate-y-1/2 md:block">
        <button
          type="button"
          aria-label="Toggle desktop navigation"
          aria-expanded={isDesktopNavOpen}
          onClick={() => setIsDesktopNavOpen((open) => !open)}
          className="flex size-12 cursor-pointer items-center justify-center rounded-full border border-(--border-line) bg-(--bg-card)/90 text-(--text-primary) shadow-md backdrop-blur-md transition-colors hover:border-(--accent-gold) hover:text-(--accent-gold) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent-gold)"
        >
          <ChevronRight
            className={`size-5 transition-transform duration-200 ${isDesktopNavOpen ? "rotate-0" : "rotate-180"}`}
            aria-hidden="true"
          />
        </button>

        <nav
          aria-label="Desktop navigation"
          className={`absolute top-1/2 right-14 flex max-h-[calc(100vh-2rem)] -translate-y-1/2 flex-col items-end overflow-hidden rounded-xl border border-(--border-subtle) bg-(--bg-card)/90 text-sm font-medium tracking-wider text-(--text-secondary) uppercase shadow-lg backdrop-blur-md transition-[max-width,padding,opacity,transform,visibility] duration-300 ease-out ${
            isDesktopNavOpen
              ? "visible max-w-48 translate-x-0 gap-8 px-5 py-6 opacity-100"
              : "pointer-events-none invisible max-w-0 translate-x-3 gap-0 p-0 opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={() => scrollToSection("#differentiators")}
            className="cursor-pointer transition-colors hover:text-(--text-primary)"
          >
            Why Local
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("#packages")}
            className="cursor-pointer transition-colors hover:text-(--text-primary)"
          >
            Packages
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("#portfolio")}
            className="cursor-pointer transition-colors hover:text-(--text-primary)"
          >
            Portfolio
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("#team")}
            className="cursor-pointer transition-colors hover:text-(--text-primary)"
          >
            Founders
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("#intake")}
            className="cursor-pointer transition-colors hover:text-(--text-primary)"
          >
            Project Intake
          </button>
        </nav>
      </div>

      {/* Hero Section */}
      <section className="w-full px-8 pt-20 pb-16 sm:px-10 md:pt-28 md:pb-24 lg:px-12">
        <div className="max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-(--border-line) bg-(--bg-card) px-3.5 py-1 text-xs text-(--text-secondary)">
            <MapPin className="size-3.5 text-[#B8860B]" />
            <span>{SITE_CONFIG.location.serviceAreaText}</span>
          </div>

          <h1 className="font-serif text-4xl leading-[1.15] font-bold tracking-tight text-(--text-primary) sm:text-5xl md:text-6xl">
            {SITE_CONFIG.brand.tagline}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-(--text-secondary) sm:text-lg">
            We build fast, bilingual (Assamese &amp; English) websites with
            built-in WhatsApp ordering and UPI for small physical businesses
            across Sibsagar, Dibrugarh, and Jorhat.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {SITE_CONFIG.targetBusinesses.map((biz) => (
              <span
                key={biz}
                className="rounded-full border border-(--border-subtle) bg-(--bg-surface) px-3 py-1 text-xs text-(--text-secondary)"
              >
                {biz}
              </span>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => scrollToSection("#intake")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-(--text-primary) px-6 py-3 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90"
            >
              Book a Free Shop Visit / Call <ArrowUpRight className="size-4" />
            </button>
            <a
              href={SITE_CONFIG.brand.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-(--border-line) bg-(--bg-card) px-6 py-3 text-xs font-semibold tracking-wider text-(--text-primary) uppercase transition-colors hover:bg-(--bg-surface)"
            >
              <MessageCircle className="size-4 text-emerald-600" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Local Differentiators */}
      <section
        id="differentiators"
        className="border-t border-(--border-subtle) bg-(--bg-surface)/40 py-20"
      >
        <div className="w-full px-8 sm:px-10 lg:px-12">
          <div className="mb-12">
            <span className="text-xs font-medium tracking-widest text-(--text-secondary) uppercase">
              Built for Upper Assam
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-(--text-primary)">
              Why local shops choose {SITE_CONFIG.brand.name}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SITE_CONFIG.differentiators.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6 shadow-sm"
              >
                <Store className="mb-4 size-6 text-[#B8860B]" />
                <h3 className="font-serif text-lg font-bold text-(--text-primary)">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-(--text-secondary)">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Packages, Founding Offer & Care Plans */}
      <section id="packages" className="w-full px-8 py-20 sm:px-10 lg:px-12">
        <div className="mb-10">
          <span className="text-xs font-medium tracking-widest text-(--text-secondary) uppercase">
            Fixed Upfront Pricing
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-(--text-primary)">
            Build Packages &amp; Site Rescue
          </h2>
        </div>

        {/* 30% Founding-Client Offer Banner */}
        <div className="mb-10 flex flex-col gap-4 rounded-xl border border-[#B8860B]/40 bg-[#B8860B]/10 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#B8860B] uppercase">
              <Sparkles className="size-3.5" />
              <span>{SITE_CONFIG.foundingOffer.badge}</span>
            </div>
            <h3 className="mt-1 font-serif text-xl font-bold text-(--text-primary)">
              {SITE_CONFIG.foundingOffer.headline}
            </h3>
            <p className="mt-1 text-sm text-(--text-secondary)">
              {SITE_CONFIG.foundingOffer.details}
            </p>
          </div>
          <a
            href="#intake"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-(--text-primary) px-5 py-2.5 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90"
          >
            Claim Founding Slot <ArrowUpRight className="size-4" />
          </a>
        </div>

        {/* Build Packages Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SITE_CONFIG.packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`flex flex-col justify-between rounded-xl border bg-(--bg-card) p-6 ${
                pkg.featured
                  ? "border-[#B8860B] shadow-md"
                  : "border-(--border-line) shadow-sm"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-xl font-bold text-(--text-primary)">
                    {pkg.name}
                  </h3>
                  {pkg.featured && (
                    <span className="rounded-full bg-[#B8860B]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#B8860B]">
                      Popular
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-baseline gap-2.5">
                  <span className="text-2xl font-bold text-(--text-primary)">
                    {pkg.foundingPrice ?? pkg.regularPrice}
                  </span>
                  {pkg.foundingPrice && (
                    <span className="text-sm text-(--text-secondary) line-through">
                      {pkg.regularPrice}
                    </span>
                  )}
                </div>
                {pkg.foundingPrice && (
                  <p className="mt-0.5 text-[11px] text-[#B8860B]">
                    Founding-client rate (30% off)
                  </p>
                )}

                <p className="mt-3 text-sm leading-relaxed text-(--text-secondary)">
                  {pkg.description}
                </p>

                <ul className="mt-4 space-y-2">
                  {pkg.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-(--text-secondary)"
                    >
                      <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href="#intake"
                className="mt-6 inline-flex items-center justify-center gap-1.5 rounded-md border border-(--border-line) bg-(--bg-surface) px-4 py-2 text-xs font-semibold tracking-wider text-(--text-primary) uppercase transition-colors hover:bg-(--bg-canvas)"
              >
                Select {pkg.name} <ArrowUpRight className="size-3.5" />
              </a>
            </div>
          ))}
        </div>

        {/* Maintenance / Care Plans (Coming Soon) */}
        <div className="mt-14 rounded-xl border border-(--border-line) bg-(--bg-surface)/50 p-6 md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2">
                <h3 className="font-serif text-2xl font-bold text-(--text-primary)">
                  Maintenance &amp; Care Plans
                </h3>
                <span className="rounded-full border border-(--border-line) bg-(--bg-card) px-2.5 py-0.5 text-[11px] tracking-wider text-(--text-secondary) uppercase">
                  {SITE_CONFIG.carePlans.statusLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-(--text-secondary)">
                {SITE_CONFIG.carePlans.note}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {SITE_CONFIG.carePlans.plans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-lg border border-(--border-subtle) bg-(--bg-card) p-5"
              >
                <div className="flex items-baseline justify-between">
                  <h4 className="font-serif text-lg font-bold text-(--text-primary)">
                    {plan.name}
                  </h4>
                  <span className="text-sm font-semibold text-(--text-primary)">
                    {plan.monthlyPrice}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-(--text-secondary)">
                  {plan.yearlyNote}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-(--text-secondary)">
                  {plan.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio & Founding Client Slots */}
      <section
        id="portfolio"
        className="border-t border-(--border-subtle) bg-(--bg-surface)/30 py-20"
      >
        <div className="w-full px-8 sm:px-10 lg:px-12">
          <div className="mb-12">
            <span className="text-xs font-medium tracking-widest text-(--text-secondary) uppercase">
              Portfolio &amp; Founding Slots
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-(--text-primary)">
              Selected client work &amp; founding-client slots
            </h2>
          </div>

          {loadingPortfolio ? (
            <div className="flex items-center justify-center rounded-xl border border-(--border-line) bg-(--bg-card) p-12 text-sm text-(--text-secondary)">
              <Loader2 className="mr-2 size-4 animate-spin" />
              Loading portfolio…
            </div>
          ) : portfolioError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-700">
              Unable to load portfolio items: {portfolioError}
            </div>
          ) : portfolioItems.length === 0 ? (
            <div className="rounded-xl border border-(--border-line) bg-(--bg-card) p-8 text-center text-sm text-(--text-secondary)">
              No published portfolio items yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {portfolioItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-(--border-line) bg-(--bg-card)"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-(--text-secondary) uppercase">
                        {item.category}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] ${
                          item.status === "live"
                            ? "bg-emerald-500/15 text-emerald-700"
                            : "bg-[#B8860B]/15 text-[#B8860B]"
                        }`}
                      >
                        {item.status === "live" ? "Live" : "Open Slot"}
                      </span>
                    </div>
                    <h4 className="mt-2 font-serif text-2xl font-bold text-(--text-primary)">
                      {item.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-(--text-secondary)">
                      {item.location}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-(--text-secondary)">
                      {item.summary}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-(--bg-surface) px-2.5 py-1 text-[11px] text-(--text-primary)"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    {item.live_url && (
                      <a
                        href={item.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-(--text-primary) underline-offset-4 hover:underline"
                      >
                        Visit live site
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Sample Demo Suite */}
          <div className="mt-12 rounded-xl border border-(--border-line) bg-(--bg-card) p-6 md:p-8">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold tracking-widest text-(--accent-gold) uppercase">
                  Interactive Phone Demos
                </span>
                <h3 className="mt-1 font-serif text-2xl font-bold text-(--text-primary)">
                  Try our 3 sample sites for Upper Assam businesses
                </h3>
              </div>
              <p className="text-xs text-(--text-secondary)">
                Invented brands &bull; Mobile-first
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                {
                  to: "/demos/restaurant",
                  title: "Ahom Kitchen",
                  type: "Restaurant · Sibsagar",
                  desc: "Digital menu, cart total, and one-tap WhatsApp pickup ordering.",
                },
                {
                  to: "/demos/clinic",
                  title: "Brahmaputra Dental Care",
                  type: "Clinic · Dibrugarh",
                  desc: "Treatment fees, doctor bio, and WhatsApp appointment slot booking.",
                },
                {
                  to: "/demos/shop",
                  title: "Muga Loom & Craft House",
                  type: "Retail Shop · Jorhat",
                  desc: "Product showcase, UPI ID checkout, and Assamese / English toggle.",
                },
              ].map((demo) => (
                <Link
                  key={demo.to}
                  to={demo.to}
                  className="group flex flex-col justify-between rounded-lg border border-(--border-subtle) bg-(--bg-surface)/50 p-4 transition-colors hover:border-(--accent-gold)"
                >
                  <div>
                    <span className="text-[11px] text-(--text-secondary) uppercase">
                      {demo.type}
                    </span>
                    <h4 className="mt-1 font-serif text-lg font-bold text-(--text-primary) group-hover:underline">
                      {demo.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-(--text-secondary)">
                      {demo.desc}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-(--text-primary)">
                    Open sample demo
                    <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team Bios */}
      <section id="team" className="border-t border-(--border-subtle) py-20">
        <div className="w-full px-8 sm:px-10 lg:px-12">
          <div className="mb-12">
            <span className="text-xs font-medium tracking-widest text-(--text-secondary) uppercase">
              Founders
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-(--text-primary)">
              Work directly with the builders &bull; No middle managers
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {SITE_CONFIG.founders.map((founder) => (
              <div
                key={founder.name}
                className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-(--text-primary) text-sm font-bold text-(--bg-canvas)">
                    {founder.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-serif text-lg font-bold text-(--text-primary)">
                      {founder.name}
                    </h4>
                    <p className="text-xs text-(--text-secondary)">
                      {founder.role}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-(--text-secondary)">
                  {founder.bio}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Project Intake Section */}
      <section
        id="intake"
        className="border-t border-(--border-subtle) bg-(--bg-surface)/40 py-20"
      >
        <div className="w-full px-8 sm:px-10 lg:px-12">
          <div className="mb-10 text-center">
            <span className="text-xs font-medium tracking-widest text-(--text-secondary) uppercase">
              Direct Project Intake
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-(--text-primary)">
              Request a free shop visit or discovery call
            </h2>
            <p className="mt-2 text-sm text-(--text-secondary)">
              Submit your shop details below or{" "}
              <a
                href={SITE_CONFIG.brand.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-(--text-primary) underline"
              >
                message us directly on WhatsApp
              </a>
              . We respond within 24 hours.
            </p>
          </div>

          <InboundIntakeForm />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-(--border-subtle) py-8 text-center text-xs text-(--text-secondary)">
        <div className="flex w-full flex-col items-center justify-between gap-3 px-8 sm:flex-row sm:px-10 lg:px-12">
          <p>
            &copy; 2026 {SITE_CONFIG.brand.name} &bull;{" "}
            {SITE_CONFIG.founders.map((f) => f.name).join(" & ")} &bull;{" "}
            {SITE_CONFIG.location.serviceAreaText} &bull;{" "}
            {SITE_CONFIG.brand.domain}
          </p>
          <nav aria-label="Legal" className="flex items-center gap-4 text-xs">
            <Link
              to="/privacy"
              className="underline-offset-4 hover:text-(--text-primary) hover:underline"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="underline-offset-4 hover:text-(--text-primary) hover:underline"
            >
              Terms of Service
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
