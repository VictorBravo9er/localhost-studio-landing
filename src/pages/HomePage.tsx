import React from "react";
import InboundIntakeForm from "@/components/InboundIntakeForm";
import { ArrowUpRight, Code2, Sparkles, RefreshCw, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 backdrop-blur-md border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-serif text-xl font-bold tracking-tight text-[var(--text-primary)]">
              R&amp;V <span className="font-sans text-xs uppercase tracking-widest text-[var(--text-secondary)]">Studio</span>
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            <a href="#services" className="hover:text-[var(--text-primary)] transition-colors">Services</a>
            <a href="#case-studies" className="hover:text-[var(--text-primary)] transition-colors">Case Studies</a>
            <a href="#team" className="hover:text-[var(--text-primary)] transition-colors">Engineers</a>
            <a href="#intake" className="hover:text-[var(--text-primary)] transition-colors">Project Intake</a>
            <Link
              to="/admin"
              className="rounded-full border border-[var(--border-line)] px-3.5 py-1 text-[11px] hover:bg-[var(--bg-card)] transition-colors"
            >
              Dev Portal
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 md:pt-28 md:pb-24">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-line)] bg-[var(--bg-card)] px-3.5 py-1 text-xs font-mono text-[var(--text-secondary)] mb-6">
            <Sparkles className="h-3.5 w-3.5 text-[#B8860B]" />
            <span>Full-Stack Web Engineering &bull; RickSnap &amp; VictorBravo9er</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.15]">
            We build, modernize, and maintain high-performing websites for local businesses.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
            From modern responsive customer applications to total migrations away from slow legacy platforms, we engineer reliable digital assets that drive footfall, bookings, and revenue.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#intake"
              className="inline-flex items-center gap-2 rounded-md bg-[var(--text-primary)] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--bg-canvas)] hover:opacity-90 transition-opacity"
            >
              Start Your Project <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href="#services"
              className="inline-flex items-center gap-2 rounded-md border border-[var(--border-line)] bg-[var(--bg-card)] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
            >
              Explore Capabilities
            </a>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section id="services" className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/40 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-12">
            <span className="text-xs font-mono font-medium uppercase tracking-widest text-[var(--text-secondary)]">
              Core Capabilities
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[var(--text-primary)]">
              Tailored digital infrastructure for regional &amp; local brands
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] p-6 shadow-sm">
              <Code2 className="h-7 w-7 text-[var(--text-primary)] mb-4" />
              <h3 className="text-lg font-serif font-bold text-[var(--text-primary)]">
                Bespoke Web Applications
              </h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                Custom ordering platforms, reservation booking flows, and client dashboards built directly on Vite, React, and Supabase.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] p-6 shadow-sm">
              <RefreshCw className="h-7 w-7 text-[var(--text-primary)] mb-4" />
              <h3 className="text-lg font-serif font-bold text-[var(--text-primary)]">
                Modernization &amp; Revamps
              </h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                Migrating slow, vulnerable WordPress and outdated monoliths to instant-load static architectures with 95+ Lighthouse scores.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] p-6 shadow-sm">
              <ShieldCheck className="h-7 w-7 text-[var(--text-primary)] mb-4" />
              <h3 className="text-lg font-serif font-bold text-[var(--text-primary)]">
                Conversion &amp; Upkeep Plans
              </h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                Continuous maintenance, local SEO optimization, guaranteed uptime, and zero-headache content updates for busy business owners.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Case Studies / Proof */}
      <section id="case-studies" className="max-w-6xl mx-auto px-6 py-20">
        <div className="mb-12">
          <span className="text-xs font-mono font-medium uppercase tracking-widest text-[var(--text-secondary)]">
            Proven Execution
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-[var(--text-primary)]">
            Engineered for speed, durability, and business results
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] overflow-hidden">
            <div className="h-44 bg-[var(--bg-surface)] p-6 flex flex-col justify-end border-b border-[var(--border-subtle)]">
              <span className="text-xs font-mono uppercase text-[var(--text-secondary)]">Hospitality &amp; Dining</span>
              <h4 className="font-serif text-2xl font-bold text-[var(--text-primary)]">L’Osteria Del Monte</h4>
            </div>
            <div className="p-6">
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Migrated an unmaintained WordPress site to Vite React. Reduced initial load from 4.8s to 380ms, increasing online reservation conversions by 42% in 60 days.
              </p>
              <div className="mt-4 flex gap-2">
                <span className="rounded bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-mono text-[var(--text-primary)]">100 Lighthouse Score</span>
                <span className="rounded bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-mono text-[var(--text-primary)]">Supabase Realtime</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] overflow-hidden">
            <div className="h-44 bg-[var(--bg-surface)] p-6 flex flex-col justify-end border-b border-[var(--border-subtle)]">
              <span className="text-xs font-mono uppercase text-[var(--text-secondary)]">Healthcare &amp; Diagnostics</span>
              <h4 className="font-serif text-2xl font-bold text-[var(--text-primary)]">Apex Dental &amp; Aesthetics</h4>
            </div>
            <div className="p-6">
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Built an appointment scheduling portal with real-time SMS/Email appointment confirmations via Resend, eliminating manual receptionist re-entry and reducing no-shows.
              </p>
              <div className="mt-4 flex gap-2">
                <span className="rounded bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-mono text-[var(--text-primary)]">Realtime Bookings</span>
                <span className="rounded bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-mono text-[var(--text-primary)]">Resend Edge Function</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Bios */}
      <section id="team" className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/30 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-12">
            <span className="text-xs font-mono font-medium uppercase tracking-widest text-[var(--text-secondary)]">
              Leadership &amp; Engineering
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[var(--text-primary)]">
              Direct access to senior engineers &bull; No middle managers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] p-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center font-bold text-sm">
                  RS
                </div>
                <div>
                  <h4 className="font-serif text-lg font-bold text-[var(--text-primary)]">RickSnap</h4>
                  <p className="text-xs text-[var(--text-secondary)] font-mono">Partner &bull; Full-Stack &amp; Product UI</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-[var(--text-secondary)] leading-relaxed">
                Specializes in fluid web interactions, design systems, conversion architectures, and high-fidelity React experiences.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-line)] bg-[var(--bg-card)] p-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center font-bold text-sm">
                  VB
                </div>
                <div>
                  <h4 className="font-serif text-lg font-bold text-[var(--text-primary)]">VictorBravo9er</h4>
                  <p className="text-xs text-[var(--text-secondary)] font-mono">Partner &bull; Systems Architecture &amp; Data</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-[var(--text-secondary)] leading-relaxed">
                Specializes in relational schemas, serverless edge functions, agentic LLM pipelines, autonomous event dispatch, and cloud integrations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Project Intake Section */}
      <section id="intake" className="max-w-4xl mx-auto px-6 py-20">
        <div className="text-center mb-10">
          <span className="text-xs font-mono font-medium uppercase tracking-widest text-[var(--text-secondary)]">
            Scene 1 &bull; Direct Project Intake
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-[var(--text-primary)]">
            Request an engineering review &amp; proposal
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Submit your goals below. Our founders review every proposal directly and respond within 24 hours.
          </p>
        </div>

        <InboundIntakeForm />
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] py-8 text-center text-xs text-[var(--text-secondary)]">
        <p>&copy; 2026 R&amp;V Studio &bull; RickSnap &amp; VictorBravo9er &bull; rvstudio.site</p>
      </footer>
    </div>
  );
}
