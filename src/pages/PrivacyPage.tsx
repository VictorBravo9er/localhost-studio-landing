import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { SITE_CONFIG } from "@/config/site";

export default function PrivacyPage() {
  useEffect(() => {
    document.title = `Privacy Policy · ${SITE_CONFIG.brand.name}`;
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
          <ShieldCheck className="size-3.5 text-(--accent-gold)" />
          <span>Legal &amp; Data Protection</span>
        </div>

        <h1 className="mt-4 font-serif text-3xl font-bold md:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-(--text-secondary)">
          Effective Date: December 15, 2026 &bull; {SITE_CONFIG.brand.name} (
          {SITE_CONFIG.location.serviceAreaText})
        </p>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-(--text-secondary)">
          <section className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6">
            <h2 className="font-serif text-lg font-bold text-(--text-primary)">
              1. Who We Are
            </h2>
            <p className="mt-2">
              {SITE_CONFIG.brand.name} ({SITE_CONFIG.brand.domain}) is an
              independent web engineering studio founded by{" "}
              {SITE_CONFIG.founders.map((f) => f.name).join(" and ")}, serving
              local businesses across {SITE_CONFIG.location.serviceAreaText}.
            </p>
          </section>

          <section className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6">
            <h2 className="font-serif text-lg font-bold text-(--text-primary)">
              2. Information We Collect
            </h2>
            <p className="mt-2">
              When you submit a project inquiry through our intake form or
              contact us via email or WhatsApp, we collect only the information
              you voluntarily provide:
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              <li>
                Your name, business or shop name, and town/city in Upper Assam
              </li>
              <li>
                Contact details (email address and optional phone / WhatsApp
                number)
              </li>
              <li>
                Project scope, package interest, budget range, and any notes you
                share
              </li>
            </ul>
            <p className="mt-3">
              We do not use third-party advertising trackers, behavioral
              profiling cookies, or sell visitor data to any third party.
            </p>
          </section>

          <section className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6">
            <h2 className="font-serif text-lg font-bold text-(--text-primary)">
              3. How We Process &amp; Store Your Data
            </h2>
            <p className="mt-2">
              Your inquiry details are used solely to review your request,
              prepare a tailored proposal, and communicate with you about your
              website or software project.
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              <li>
                <strong className="text-(--text-primary)">Supabase:</strong>{" "}
                Inquiry records and project correspondence are stored securely
                in our Supabase PostgreSQL database with row-level security and
                authenticated access limited to the studio founders.
              </li>
              <li>
                <strong className="text-(--text-primary)">Resend:</strong>{" "}
                Transactional email confirmations and direct replies to your
                inquiry are delivered via Resend.
              </li>
              <li>
                <strong className="text-(--text-primary)">
                  Vercel Hosting:
                </strong>{" "}
                Standard server access logs (such as IP address and user agent)
                may be processed briefly by our hosting provider for security
                and reliability.
              </li>
            </ul>
          </section>

          <section className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6">
            <h2 className="font-serif text-lg font-bold text-(--text-primary)">
              4. Data Retention &amp; Your Rights
            </h2>
            <p className="mt-2">
              We retain project inquiry data only for as long as needed to
              respond to your request or maintain an active client relationship.
              You may request access to, correction of, or complete deletion of
              your personal data at any time.
            </p>
          </section>

          <section className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6">
            <h2 className="font-serif text-lg font-bold text-(--text-primary)">
              5. Contact &amp; Deletion Requests
            </h2>
            <p className="mt-2">
              To ask questions about this policy or request deletion of your
              inquiry data, email us at{" "}
              <a
                href={`mailto:${SITE_CONFIG.brand.email}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-(--text-primary) underline underline-offset-4"
              >
                <Mail className="size-3.5" />
                {SITE_CONFIG.brand.email}
              </a>{" "}
              or message us on WhatsApp at{" "}
              <a
                href={SITE_CONFIG.brand.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-(--text-primary) underline underline-offset-4"
              >
                {SITE_CONFIG.brand.whatsappDisplay}
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
