import { ArrowLeft, FileText, Mail } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { SITE_CONFIG } from "@/config/site";

export default function TermsPage() {
  useEffect(() => {
    document.title = `Terms of Service · ${SITE_CONFIG.brand.name}`;
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-(--bg-canvas) text-(--text-primary)">
      <header className="border-b border-(--border-subtle) bg-(--bg-canvas)/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-(--text-secondary) transition-colors hover:text-(--text-primary)"
          >
            <ArrowLeft className="size-3.5" />
            Back to {SITE_CONFIG.brand.name}
          </Link>
          <span className="text-xs text-(--text-muted)">
            {SITE_CONFIG.brand.domain}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12 md:py-16">
        <div className="inline-flex items-center gap-2 rounded-full border border-(--border-line) bg-(--bg-card) px-3 py-1 text-xs text-(--text-secondary)">
          <FileText className="size-3.5 text-(--accent-gold)" />
          <span>Service Terms &amp; Disclosures</span>
        </div>

        <h1 className="mt-4 font-serif text-3xl font-bold md:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-2 text-xs text-(--text-secondary)">
          Effective Date: December 15, 2026 &bull; {SITE_CONFIG.brand.name} (
          {SITE_CONFIG.location.serviceAreaText})
        </p>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-(--text-secondary)">
          <section className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6">
            <h2 className="font-serif text-lg font-bold text-(--text-primary)">
              1. Fixed-Price Scope &amp; Proposals
            </h2>
            <p className="mt-2">
              All website, storefront, and custom application builds are
              delivered under a written, fixed-price proposal and Website
              Development Agreement signed before work begins. Each build
              includes up to two revision rounds on the agreed scope; additional
              features or out-of-scope changes are quoted separately in writing.
            </p>
          </section>

          <section className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6">
            <h2 className="font-serif text-lg font-bold text-(--text-primary)">
              2. Payment Schedule (50 / 50)
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong className="text-(--text-primary)">50% Deposit:</strong>{" "}
                Due upon signing the agreement to reserve your build slot and
                begin work (non-refundable once work starts).
              </li>
              <li>
                <strong className="text-(--text-primary)">
                  50% Final Balance:
                </strong>{" "}
                Due upon staging approval and before live launch, final code
                delivery, and credential handover.
              </li>
              <li>
                Founding-client discounts (30% off through{" "}
                {SITE_CONFIG.foundingOffer.validThrough}) apply where agreed in
                writing in exchange for a brief case study, testimonial, and
                review.
              </li>
            </ul>
          </section>

          <section className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6">
            <h2 className="font-serif text-lg font-bold text-(--text-primary)">
              3. Client-Owned Domains, Hosting &amp; Accounts
            </h2>
            <p className="mt-2">
              Your domain name, web hosting, payment gateway (UPI/Razorpay), and
              third-party accounts are registered in{" "}
              <strong className="text-(--text-primary)">your own name</strong>{" "}
              and paid directly by you. We configure them on your behalf so you
              always retain 100% ownership and administrative control. Upon full
              payment, you own the custom design and code written specifically
              for your project.
            </p>
          </section>

          <section className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6">
            <h2 className="font-serif text-lg font-bold text-(--text-primary)">
              4. 30-Day Post-Launch Bug-Fix Warranty
            </h2>
            <p className="mt-2">
              Every delivered build includes 30 days of free bug fixes after
              go-live for defects in agreed features. Ongoing updates, uptime
              monitoring, backups, and seasonal edits beyond the 30-day warranty
              are available through optional monthly or yearly Care Plans under
              a separate agreement.
            </p>
          </section>

          <section className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6">
            <h2 className="font-serif text-lg font-bold text-(--text-primary)">
              5. Disclosure of AI-Assisted Delivery
            </h2>
            <p className="mt-2">
              {SITE_CONFIG.brand.name} uses modern AI tools to accelerate parts
              of interface design, copy drafting, and software engineering.
              Every deliverable is reviewed, tested, and verified by our human
              engineering team. Clients review and approve all published copy,
              pricing, and product descriptions before launch.
            </p>
          </section>

          <section className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6">
            <h2 className="font-serif text-lg font-bold text-(--text-primary)">
              6. Questions &amp; Contact
            </h2>
            <p className="mt-2">
              For questions about these terms or to request a copy of our
              standard Website Development Agreement, contact{" "}
              <a
                href={`mailto:${SITE_CONFIG.brand.email}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-(--text-primary) underline underline-offset-4"
              >
                <Mail className="size-3.5" />
                {SITE_CONFIG.brand.email}
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
