import {
  ArrowUpRight,
  Check,
  MapPin,
  MessageCircle,
  Sparkles,
  Store,
  Terminal,
} from "lucide-react";
import InboundIntakeForm from "@/components/InboundIntakeForm";
import { SITE_CONFIG } from "@/config/site";

export default function HomePage() {
  const scrollToSection = (targetId: string) => {
    if (targetId === "#") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.querySelector(targetId);
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const headerOffset = 72;
    const targetY =
      el.getBoundingClientRect().top + window.scrollY - headerOffset;

    if (prefersReducedMotion) {
      window.scrollTo(0, targetY);
      return;
    }

    const startY = window.scrollY;
    const distance = targetY - startY;
    const duration = 350;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - (1 - progress) ** 3;
      window.scrollTo(0, startY + distance * easeOut);
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  return (
    <div className="min-h-screen">
      {/* Top Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/85">
        <div className="max-w-6xl mx-auto px-6 py-3 md:h-16 md:py-0 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
          <button
            type="button"
            onClick={() => scrollToSection("#")}
            className="flex items-center gap-2.5 group w-fit cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-line)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--text-primary)]">
              <Terminal className="h-3.5 w-3.5 text-[#B8860B]" />
              <span>{SITE_CONFIG.brand.promptPrefix}</span>
              <span
                className="inline-block h-3.5 w-1.5 bg-[#B8860B] animate-pulse"
                aria-hidden="true"
              />
            </span>
            <span className="font-serif text-lg font-bold tracking-tight text-[var(--text-primary)]">
              {SITE_CONFIG.brand.name}
            </span>
          </button>

          {/* Mobile Navigation (listed under logo) */}
          <nav
            aria-label="Mobile navigation"
            className="flex md:hidden flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]"
          >
            <button
              type="button"
              onClick={() => scrollToSection("#differentiators")}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Why Local
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("#packages")}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Packages
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("#portfolio")}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Portfolio
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("#team")}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Founders
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("#intake")}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Project Intake
            </button>
          </nav>
        </div>
      </header>

      {/* Desktop Vertical Right-Border Navigation */}
      <nav
        aria-label="Desktop navigation"
        className="hidden md:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/85 backdrop-blur-md px-5 py-6 text-sm font-medium uppercase tracking-wider text-[var(--text-secondary)] shadow-sm"
      >
        <button
          type="button"
          onClick={() => scrollToSection("#differentiators")}
          className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          Why Local
        </button>
        <button
          type="button"
          onClick={() => scrollToSection("#packages")}
          className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          Packages
        </button>
        <button
          type="button"
          onClick={() => scrollToSection("#portfolio")}
          className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          Portfolio
        </button>
        <button
          type="button"
          onClick={() => scrollToSection("#team")}
          className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          Founders
        </button>
        <button
          type="button"
          onClick={() => scrollToSection("#intake")}
          className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          Project Intake
        </button>
      </nav>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 md:pt-28 md:pb-24">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-line)] bg-[var(--bg-card)] px-3.5 py-1 text-xs font-mono text-[var(--text-secondary)] mb-6">
            <MapPin className="h-3.5 w-3.5 text-[#B8860B]" />
            <span>{SITE_CONFIG.location.serviceAreaText}</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.15]">
            {SITE_CONFIG.brand.tagline}
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
            We build fast, bilingual (Assamese &amp; English) websites with
            built-in WhatsApp ordering and UPI for small physical businesses
            across Sibsagar, Dibrugarh, and Jorhat.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {SITE_CONFIG.targetBusinesses.map((biz) => (
              <span
                key={biz}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs text-[var(--text-secondary)]"
              >
                {biz}
              </span>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => scrollToSection("#intake")}
              className="inline-flex items-center gap-2 rounded-md bg-[var(--text-primary)] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--bg-canvas)] hover:opacity-90 transition-opacity cursor-pointer"
            >
              Book a Free Shop Visit / Call <ArrowUpRight className="h-4 w-4" />
            </button>
            <a
              href={SITE_CONFIG.brand.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-[var(--border-line)] bg-[var(--bg-card)] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Local Differentiators */}
      <section
        id="differentiators"
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/40 py-20"
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-12">
            <span className="text-xs font-mono font-medium uppercase tracking-widest text-[var(--text-secondary)]">
              Built for Upper Assam
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[var(--text-primary)]">
              Why local shops choose {SITE_CONFIG.brand.name}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SITE_CONFIG.differentiators.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] p-6 shadow-sm"
              >
                <Store className="h-6 w-6 text-[#B8860B] mb-4" />
                <h3 className="text-lg font-serif font-bold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Packages, Founding Offer & Care Plans */}
      <section id="packages" className="max-w-6xl mx-auto px-6 py-20">
        <div className="mb-10">
          <span className="text-xs font-mono font-medium uppercase tracking-widest text-[var(--text-secondary)]">
            Fixed Upfront Pricing
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-[var(--text-primary)]">
            Build Packages &amp; Site Rescue
          </h2>
        </div>

        {/* 30% Founding-Client Offer Banner */}
        <div className="mb-10 rounded-xl border border-[#B8860B]/40 bg-[#B8860B]/10 p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-[#B8860B]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{SITE_CONFIG.foundingOffer.badge}</span>
            </div>
            <h3 className="mt-1 font-serif text-xl font-bold text-[var(--text-primary)]">
              {SITE_CONFIG.foundingOffer.headline}
            </h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {SITE_CONFIG.foundingOffer.details}
            </p>
          </div>
          <a
            href="#intake"
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-md bg-[var(--text-primary)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--bg-canvas)] hover:opacity-90 transition-opacity"
          >
            Claim Founding Slot <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        {/* Build Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SITE_CONFIG.packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`rounded-xl border p-6 flex flex-col justify-between bg-[var(--bg-card)] ${
                pkg.featured
                  ? "border-[#B8860B] shadow-md"
                  : "border-[var(--border-line)] shadow-sm"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-xl font-bold text-[var(--text-primary)]">
                    {pkg.name}
                  </h3>
                  {pkg.featured && (
                    <span className="rounded-full bg-[#B8860B]/15 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-[#B8860B]">
                      Popular
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-baseline gap-2.5">
                  <span className="font-mono text-2xl font-bold text-[var(--text-primary)]">
                    {pkg.foundingPrice ?? pkg.regularPrice}
                  </span>
                  {pkg.foundingPrice && (
                    <span className="font-mono text-sm line-through text-[var(--text-secondary)]">
                      {pkg.regularPrice}
                    </span>
                  )}
                </div>
                {pkg.foundingPrice && (
                  <p className="mt-0.5 text-[11px] font-mono text-[#B8860B]">
                    Founding-client rate (30% off)
                  </p>
                )}

                <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {pkg.description}
                </p>

                <ul className="mt-4 space-y-2">
                  {pkg.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-[var(--text-secondary)]"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href="#intake"
                className="mt-6 inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--border-line)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] transition-colors"
              >
                Select {pkg.name} <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>

        {/* Maintenance / Care Plans (Coming Soon) */}
        <div className="mt-14 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)]/50 p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <div className="inline-flex items-center gap-2">
                <h3 className="font-serif text-2xl font-bold text-[var(--text-primary)]">
                  Maintenance &amp; Care Plans
                </h3>
                <span className="rounded-full border border-[var(--border-line)] bg-[var(--bg-card)] px-2.5 py-0.5 text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                  {SITE_CONFIG.carePlans.statusLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {SITE_CONFIG.carePlans.note}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SITE_CONFIG.carePlans.plans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5"
              >
                <div className="flex items-baseline justify-between">
                  <h4 className="font-serif text-lg font-bold text-[var(--text-primary)]">
                    {plan.name}
                  </h4>
                  <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                    {plan.monthlyPrice}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-[var(--text-secondary)] mt-0.5">
                  {plan.yearlyNote}
                </p>
                <p className="mt-2.5 text-xs text-[var(--text-secondary)] leading-relaxed">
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
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/30 py-20"
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-12">
            <span className="text-xs font-mono font-medium uppercase tracking-widest text-[var(--text-secondary)]">
              Portfolio &amp; Founding Slots
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[var(--text-primary)]">
              Our flagship build &amp; first 3 founding-client slots
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SITE_CONFIG.portfolio.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] overflow-hidden flex flex-col justify-between"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono uppercase text-[var(--text-secondary)]">
                      {item.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono ${
                        item.status === "live"
                          ? "bg-emerald-500/15 text-emerald-700"
                          : "bg-[#B8860B]/15 text-[#B8860B]"
                      }`}
                    >
                      {item.status === "live" ? "Live" : "Open Slot"}
                    </span>
                  </div>
                  <h4 className="mt-2 font-serif text-2xl font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h4>
                  <p className="text-xs font-mono text-[var(--text-secondary)] mt-0.5">
                    {item.location}
                  </p>
                  <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-mono text-[var(--text-primary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Bios */}
      <section
        id="team"
        className="border-t border-[var(--border-subtle)] py-20"
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-12">
            <span className="text-xs font-mono font-medium uppercase tracking-widest text-[var(--text-secondary)]">
              Founders
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[var(--text-primary)]">
              Work directly with the builders &bull; No middle managers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SITE_CONFIG.founders.map((founder) => (
              <div
                key={founder.name}
                className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] p-6"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center font-bold text-sm">
                    {founder.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-serif text-lg font-bold text-[var(--text-primary)]">
                      {founder.name}
                    </h4>
                    <p className="text-xs text-[var(--text-secondary)] font-mono">
                      {founder.role}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-[var(--text-secondary)] leading-relaxed">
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
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/40 py-20"
      >
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-10">
            <span className="text-xs font-mono font-medium uppercase tracking-widest text-[var(--text-secondary)]">
              Direct Project Intake
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[var(--text-primary)]">
              Request a free shop visit or discovery call
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Submit your shop details below or{" "}
              <a
                href={SITE_CONFIG.brand.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-medium text-[var(--text-primary)]"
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
      <footer className="border-t border-[var(--border-subtle)] py-8 text-center text-xs text-[var(--text-secondary)]">
        <p>
          &copy; 2026 {SITE_CONFIG.brand.name} &bull;{" "}
          {SITE_CONFIG.founders.map((f) => f.name).join(" & ")} &bull;{" "}
          {SITE_CONFIG.location.serviceAreaText} &bull;{" "}
          {SITE_CONFIG.brand.domain}
        </p>
      </footer>
    </div>
  );
}
