import {
  ArrowUpRight,
  Check,
  Layers,
  Layout,
  Loader2,
  MessageCircle,
  Target,
  Terminal,
  Zap,
} from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import InboundIntakeForm from "@/components/InboundIntakeForm";
import ThemeToggle from "@/components/ThemeToggle";
import { SITE_CONFIG } from "@/config/site";
import {
  getPublishedPortfolioItems,
  type PortfolioItemRecord,
} from "@/lib/services/portfolio";

const NAV = [
  ["#services", "Services"],
  ["#pricing", "Pricing"],
  ["#portfolio", "Portfolio"],
  ["#team", "Founders"],
  ["#intake", "Project Intake"],
] as const;

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent-gold)";
const BTN = `inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition ${FOCUS}`;
const PRIMARY = `${BTN} bg-[#B8860B] text-black hover:brightness-110`;
const GHOST = `${BTN} border border-(--border-line) text-(--text-primary) hover:border-(--accent-gold)`;
const WRAP = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const SECTION = "scroll-mt-28 py-20 md:scroll-mt-16 md:py-28";
const CARD = "rounded-3xl border border-(--border-line) bg-(--bg-card)";

function scrollToSection(targetId: string) {
  const behavior: ScrollBehavior = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches
    ? "auto"
    : "smooth";

  if (targetId === "#") window.scrollTo({ top: 0, behavior });
  else document.querySelector(targetId)?.scrollIntoView({ behavior });
}

function Heading({
  label,
  title,
  children,
}: {
  label: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mb-12 max-w-2xl">
      <p className="mb-3 text-sm font-semibold text-(--accent-gold)">{label}</p>
      <h2 className="font-serif text-3xl leading-tight font-bold tracking-tight text-balance md:text-5xl">
        {title}
      </h2>
      {children && (
        <p className="mt-4 leading-relaxed text-(--text-secondary)">
          {children}
        </p>
      )}
    </div>
  );
}

export default function HomePage() {
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItemRecord[]>(
    [],
  );
  const [loadingPortfolio, setLoadingPortfolio] = useState(true);
  const [portfolioError, setPortfolioError] = useState<string | null>(null);
  const [intakeVisible, setIntakeVisible] = useState(false);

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

  // Hide the mobile action bar while the intake form is on screen.
  useEffect(() => {
    const el = document.querySelector("#intake");
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) =>
      setIntakeVisible(entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { brand, positioning, performanceProof: proof, pricing } = SITE_CONFIG;
  const serviceArea = SITE_CONFIG.location.serviceAreaText;
  const whatsapp = {
    href: brand.whatsappUrl,
    target: "_blank",
    rel: "noopener noreferrer",
  };

  return (
    <div className="min-h-screen bg-(--bg-canvas) text-(--text-primary)">
      <header className="sticky top-0 z-50 border-b border-(--border-subtle) bg-(--bg-canvas)/85 backdrop-blur-md">
        <div
          className={`${WRAP} flex min-h-16 items-center justify-between gap-4`}
        >
          <button
            type="button"
            onClick={() => scrollToSection("#")}
            className={`flex cursor-pointer items-center gap-2.5 ${FOCUS}`}
          >
            <span className="inline-flex items-center gap-1.5 rounded-md border border-(--border-line) bg-(--bg-card) px-2 py-1 font-mono text-xs font-semibold">
              <Terminal className="size-3.5 text-[#B8860B]" />
              {brand.promptPrefix}
              <span
                className="h-3.5 w-1.5 bg-[#B8860B] motion-safe:animate-pulse"
                aria-hidden="true"
              />
            </span>
            <span className="font-serif text-lg hidden sm:block font-bold">
              {brand.name}
            </span>
          </button>

          <nav aria-label="Main" className="hidden gap-7 text-sm md:flex">
            {NAV.slice(0, 4).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollToSection(id)}
                className={`cursor-pointer text-(--text-secondary) hover:text-(--text-primary) ${FOCUS}`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => scrollToSection("#intake")}
              className={`${PRIMARY} hidden! sm:block! min-h-10! px-5! md:inline-flex`}
            >
              Project Intake
            </button>
          </div>
        </div>
        <nav
          aria-label="Mobile"
          className="flex gap-5 overflow-x-auto px-5 pb-3 text-sm whitespace-nowrap text-(--text-secondary) md:hidden"
        >
          {NAV.map(([id, label]) => (
            <button key={id} type="button" onClick={() => scrollToSection(id)}>
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {/* Hero: dark spotlight stage, centred promise, glass proof panel */}
        <section className="relative isolate overflow-hidden bg-[#0b0d12] text-white">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-size-[56px_56px] mask-[radial-gradient(ellipse_at_top,black_20%,transparent_72%)]"
          />
          <div
            aria-hidden="true"
            className="absolute -top-72 left-1/2 -z-10 size-176 -translate-x-1/2 rounded-full bg-[#B8860B]/35 blur-[130px]"
          />

          <div className={`${WRAP} pt-16 pb-16 text-center md:pt-24 md:pb-24`}>
            <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/80 backdrop-blur">
              Business Systems &amp; Digital Experience
            </p>
            {/* <p className="mt-8 font-semibold text-[#e5b23a]">
              Business Systems &amp; Digital Experience
            </p> */}
            <h1 className="mx-auto mt-4 max-w-4xl text-4xl leading-[1.05] font-semibold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
              {positioning.headline}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-white/70">
              {positioning.supportingCopy}
            </p>

            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => scrollToSection("#intake")}
                className={`${PRIMARY} min-h-14! px-8! shadow-[0_0_40px_-8px_#B8860B]`}
              >
                {positioning.primaryCta} <ArrowUpRight className="size-4" />
              </button>
              <a
                {...whatsapp}
                className={`${BTN} min-h-14! border border-white/20 bg-white/5 px-8! hover:bg-white/10`}
              >
                <MessageCircle className="size-4 text-emerald-400" />
                Chat on WhatsApp
              </a>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection("#portfolio")}
              className={`mt-5 cursor-pointer text-sm text-white/70 underline underline-offset-4 hover:text-white ${FOCUS}`}
            >
              {positioning.secondaryCta}
            </button>

            {/* <div
              id="proof"
              className="mt-14 scroll-mt-28 rounded-3xl border border-white/15 bg-white/6 p-2 text-left shadow-2xl backdrop-blur-xl"
            >
              <div className="grid gap-2 md:grid-cols-[1.2fr_1fr_1fr]">
                <div className="p-6">
                  <p className="text-sm font-semibold text-[#e5b23a]">
                    Real results
                  </p>
                  <h2 className="mt-2 text-xl font-semibold">
                    {proof.headline}
                  </h2>
                  <p className="mt-2 text-sm text-white/65">
                    {proof.supportingCopy}
                  </p>
                </div>
                {[
                  [proof.heroStat, proof.heroStatLabel],
                  [proof.supportingStat, proof.supportingStatLabel],
                ].map(([stat, label]) => (
                  <div key={label} className="rounded-2xl bg-black/40 p-6">
                    <p className="text-5xl font-semibold tracking-tighter tabular-nums lg:text-6xl">
                      {stat}
                    </p>
                    <p className="mt-2 text-sm text-white/65">{label}</p>
                  </div>
                ))}
              </div>
              <p className="px-6 py-3 text-xs leading-relaxed text-white/55">
                Figures reflect implementation experience on selected projects
                and are not guaranteed or average outcomes. Every engagement is
                quoted after a discovery call and written scope.
              </p>
            </div> */}
          </div>
        </section>

        {/* Problems: inverted band to break the rhythm */}
        <section
          id="problems"
          className={`${SECTION} border-b border-(--border-subtle) bg-(--bg-surface)`}
        >
          <div className={WRAP}>
            <p className="mb-3 text-sm font-semibold text-[#B8860B]">
              The friction we remove
            </p>
            <h2 className="max-w-2xl font-serif text-(--text-primary) text-3xl font-bold text-balance md:text-5xl">
              Stop wrestling with broken processes
            </h2>
            <ul className="mt-12 grid gap-8 md:grid-cols-3">
              {SITE_CONFIG.problems.map((problem) => (
                <li key={problem.id} className="border-t border-[#B8860B] pt-5">
                  <Target className="mb-4 size-5 text-[#B8860B]" />
                  <p className="text-lg leading-relaxed">{problem.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Services: bento grid, first pillar featured */}
        <section id="services" className={SECTION}>
          <div className={WRAP}>
            <Heading
              label="What we work on"
              title="Business systems, not just websites"
            />
            <div className="grid gap-5 lg:grid-cols-2">
              {SITE_CONFIG.servicePillars.map((pillar, i) => {
                const Icon =
                  pillar.id === "digital-experience"
                    ? Layout
                    : pillar.id === "business-automation"
                      ? Zap
                      : Layers;
                return (
                  <article
                    key={pillar.id}
                    className={`${CARD} flex flex-col p-7 ${i === 0 ? "lg:row-span-2 lg:p-10" : ""}`}
                  >
                    <Icon className="mb-5 size-7 text-(--accent-gold)" />
                    <h3 className="font-serif text-2xl font-bold">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 leading-relaxed text-(--text-secondary)">
                      {pillar.shortDescription}
                    </p>
                    <ul className="my-6 space-y-2.5">
                      {pillar.examples.map((example) => (
                        <li key={example} className="flex gap-2.5 text-sm">
                          <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                          {example}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-auto rounded-2xl bg-[#B8860B]/10 p-4 text-sm font-semibold">
                      Outcome: {pillar.outcome}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="portfolio"
          className={`${SECTION} border-y border-(--border-subtle) bg-(--bg-surface)/40`}
        >
          <div className={WRAP}>
            <Heading
              label="Portfolio & Founding Slots"
              title="Selected client work & founding-client slots"
            />
            {loadingPortfolio ? (
              <div className={`${CARD} flex justify-center p-12 text-sm`}>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Loading portfolio…
              </div>
            ) : portfolioError ? (
              <div
                role="alert"
                className="rounded-3xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-600"
              >
                Unable to load portfolio items: {portfolioError}
              </div>
            ) : portfolioItems.length === 0 ? (
              <div className={`${CARD} p-8 text-center text-sm`}>
                No published portfolio items yet.
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {portfolioItems.map((item) => (
                  <article
                    key={item.id}
                    className={`${CARD} flex flex-col p-7`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-(--text-secondary)">
                        {item.category}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 font-semibold ${
                          item.status === "live"
                            ? "bg-emerald-500/15 text-emerald-600"
                            : "bg-[#B8860B]/15 text-(--accent-gold)"
                        }`}
                      >
                        {item.status === "live" ? "Live" : "Open Slot"}
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-2xl font-bold">
                      {item.title}
                    </h3>
                    <p className="text-xs text-(--text-secondary)">
                      {item.location}
                    </p>
                    <p className="my-4 text-sm leading-relaxed text-(--text-secondary)">
                      {item.summary}
                    </p>
                    <div className="mt-auto flex flex-wrap gap-2">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-(--border-line) px-3 py-1 text-xs"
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
                        className="mt-5 inline-flex items-center gap-1 text-sm font-semibold hover:underline"
                      >
                        Visit live site <ArrowUpRight className="size-4" />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <section id="pricing" className={SECTION}>
          <div className={WRAP}>
            <Heading
              label="Transparent starting prices"
              title="Global USD starting prices, scoped per project"
            >
              {pricing.intro}
            </Heading>
            <div className="grid gap-5 md:grid-cols-3">
              {pricing.services.map((svc) => (
                <article
                  key={svc.service}
                  className={`${CARD} flex flex-col p-7`}
                >
                  <h3 className="font-serif text-xl font-bold">
                    {svc.service}
                  </h3>
                  <p className="mt-5 text-4xl font-bold tracking-tight">
                    {svc.startingPriceUsd}
                  </p>
                  <p className="mt-3 mb-7 text-sm text-(--text-secondary)">
                    {svc.scopeSignal}
                  </p>
                  <button
                    type="button"
                    onClick={() => scrollToSection("#intake")}
                    className={`${GHOST} mt-auto`}
                  >
                    {positioning.primaryCta}
                  </button>
                </article>
              ))}
            </div>
            <p className="mt-8 rounded-2xl border border-dashed border-(--border-line) p-5 text-sm text-(--text-secondary)">
              {pricing.indiaNote}
            </p>
          </div>
        </section>

        <section
          id="team"
          className={`${SECTION} border-t border-(--border-subtle)`}
        >
          <div className={WRAP}>
            <Heading
              label="Founders"
              title="Work directly with the builders. No middle managers."
            />
            <div className="grid gap-10 md:grid-cols-2">
              {SITE_CONFIG.founders.map((founder) => (
                <article key={founder.name} className="flex gap-5">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-(--text-primary) font-bold text-(--bg-canvas)">
                    {founder.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-bold">
                      {founder.name}
                    </h3>
                    <p className="text-sm text-(--accent-gold)">
                      {founder.role}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-(--text-secondary)">
                      {founder.bio}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="intake"
          className={`${SECTION} border-t border-(--border-subtle) bg-(--bg-surface)/50`}
        >
          <div
            className={`${WRAP} grid items-start gap-10 lg:grid-cols-[1fr_1.3fr]`}
          >
            <div className="lg:sticky lg:top-24">
              <Heading
                label="Direct Project Intake"
                title="Request a free shop visit or discovery call"
              >
                Submit your shop details or message us directly on WhatsApp. We
                respond within 24 hours.
              </Heading>
              <a {...whatsapp} className={GHOST}>
                <MessageCircle className="size-4 text-emerald-600" />
                Chat on WhatsApp
              </a>
            </div>
            <div className="min-w-0">
              <InboundIntakeForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-(--border-subtle) pt-8 pb-28 text-xs text-(--text-secondary) md:pb-8">
        <div
          className={`${WRAP} flex flex-col justify-between gap-4 sm:flex-row`}
        >
          <p>
            &copy; 2026 {brand.name} &bull;{" "}
            {SITE_CONFIG.founders.map((f) => f.name).join(" & ")} &bull;{" "}
            {serviceArea} &bull; {brand.domain}
          </p>
          <nav aria-label="Legal" className="flex shrink-0 gap-4">
            <Link to="/privacy" className="hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:underline">
              Terms of Service
            </Link>
          </nav>
        </div>
      </footer>

      {!intakeVisible && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t border-(--border-subtle) bg-(--bg-canvas)/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
          <button
            type="button"
            onClick={() => scrollToSection("#intake")}
            className={`${PRIMARY} flex-1`}
          >
            {positioning.primaryCta}
          </button>
          <a {...whatsapp} className={GHOST}>
            <MessageCircle className="size-5 text-emerald-600" />
          </a>
        </div>
      )}
    </div>
  );
}
