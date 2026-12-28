import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { submitInboundIntakeAction } from "@/lib/services/inbound";
import type { InboundIntakeInput } from "@/lib/validations/schemas";

export default function InboundIntakeForm() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState<InboundIntakeInput>({
    name: "",
    email: "",
    phone: "",
    company_name: "",
    website: "",
    business_type: "Restaurant / Hospitality",
    project_type: "upgrade_redesign",
    budget_range: "₹21k–₹30k (Business)",
    target_timeline: "Within 1-2 months",
    scope_details: "",
    website_hp: "",
  });

  const updateField = (key: keyof InboundIntakeInput, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (step === 1) {
      if (!formData.company_name || !formData.name || !formData.email) {
        setErrorMsg(
          "Please provide your business name, contact name, and a valid email.",
        );
        return;
      }
    }
    setErrorMsg("");
    setStep((s) => s + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.scope_details.trim().length < 15) {
      setErrorMsg(
        "Please describe your requirements in a little more detail (at least 15 characters).",
      );
      return;
    }

    setLoading(true);
    setErrorMsg("");

    const res = await submitInboundIntakeAction(formData);
    setLoading(false);

    if (res.success) {
      setSubmitted(true);
    } else {
      setErrorMsg(res.error || "Something went wrong. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-(--border-line) bg-(--bg-card) p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto size-12 text-[#9C9583]" />
        <h3 className="mt-4 font-serif text-2xl font-bold text-(--text-primary)">
          Inquiry Successfully Dispatched
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-(--text-secondary)">
          Thank you! Rupam Krishna Bharali &amp; Vikramjit Borah have received
          your project details. We will inspect your requirements and send a
          technical review &amp; proposal to <strong>{formData.email}</strong>.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setStep(1);
          }}
          className="mt-6 rounded-md bg-(--text-primary) px-5 py-2.5 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-(--border-line) bg-(--bg-card) p-6 shadow-sm md:p-8">
      <div className="mb-6 flex items-center justify-between border-b border-(--border-subtle) pb-4">
        <div>
          <span className="text-xs font-medium tracking-widest text-(--text-secondary) uppercase">
            Step {step} of 3
          </span>
          <h3 className="font-serif text-lg font-bold text-(--text-primary)">
            {step === 1 && "Business & Contact Info"}
            {step === 2 && "Project Category & Goals"}
            {step === 3 && "Timeline & Scope Details"}
          </h3>
        </div>
        <div className="flex gap-1.5">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-2 w-6 rounded-full transition-colors ${
                s <= step ? "bg-(--text-primary)" : "bg-(--border-subtle)"
              }`}
            />
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-md border border-red-300 bg-red-50/70 p-3 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Honeypot anti-spam field (hidden from human users) */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="intake-website-hp">Leave this field empty</label>
          <input
            id="intake-website-hp"
            name="website_hp"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={formData.website_hp ?? ""}
            onChange={(e) => updateField("website_hp", e.target.value)}
          />
        </div>
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="intake-company-name"
                className="mb-1 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase"
              >
                Company / Business Name *
              </label>
              <input
                id="intake-company-name"
                type="text"
                required
                placeholder="e.g. Brahmaputra Tea House"
                value={formData.company_name}
                onChange={(e) => updateField("company_name", e.target.value)}
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3.5 py-2.5 text-sm text-(--text-primary) outline-none focus:ring-1 focus:ring-(--text-primary)"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="intake-contact-name"
                  className="mb-1 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase"
                >
                  Contact Person Name *
                </label>
                <input
                  id="intake-contact-name"
                  type="text"
                  required
                  placeholder="e.g. Ankur Saikia"
                  value={formData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3.5 py-2.5 text-sm text-(--text-primary) outline-none focus:ring-1 focus:ring-(--text-primary)"
                />
              </div>

              <div>
                <label
                  htmlFor="intake-email"
                  className="mb-1 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase"
                >
                  Email Address *
                </label>
                <input
                  id="intake-email"
                  type="email"
                  required
                  placeholder="ankur@brahmaputratea.in"
                  value={formData.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3.5 py-2.5 text-sm text-(--text-primary) outline-none focus:ring-1 focus:ring-(--text-primary)"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="intake-phone"
                  className="mb-1 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase"
                >
                  Phone (Optional)
                </label>
                <input
                  id="intake-phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3.5 py-2.5 text-sm text-(--text-primary) outline-none focus:ring-1 focus:ring-(--text-primary)"
                />
              </div>

              <div>
                <label
                  htmlFor="intake-website"
                  className="mb-1 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase"
                >
                  Current Website (If any)
                </label>
                <input
                  id="intake-website"
                  type="text"
                  placeholder="https://..."
                  value={formData.website}
                  onChange={(e) => updateField("website", e.target.value)}
                  className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3.5 py-2.5 text-sm text-(--text-primary) outline-none focus:ring-1 focus:ring-(--text-primary)"
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="intake-business-type"
                className="mb-1 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase"
              >
                Industry / Business Sector
              </label>
              <select
                id="intake-business-type"
                value={formData.business_type}
                onChange={(e) => updateField("business_type", e.target.value)}
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3.5 py-2.5 text-sm text-(--text-primary) outline-none"
              >
                <option value="Restaurant / Hospitality">
                  Restaurant / Hospitality / Cafe
                </option>
                <option value="Healthcare & Dental">
                  Medical / Dental / Wellness Clinic
                </option>
                <option value="Boutique Retail">
                  Boutique & Specialty Retail
                </option>
                <option value="Trade & Professional Services">
                  Trade / Contracting / Legal Services
                </option>
                <option value="Real Estate & Franchise">
                  Real Estate & Regional Franchise
                </option>
                <option value="Other Commercial">Other Local Commercial</option>
              </select>
            </div>

            <div>
              <div className="mb-2 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase">
                Project Classification
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {[
                  {
                    id: "new_app",
                    title: "New Storefront / Web App",
                    desc: "Online store with UPI, WhatsApp ordering, or custom booking portal.",
                  },
                  {
                    id: "upgrade_redesign",
                    title: "Business Website / Redesign",
                    desc: "Multi-page local business site or revamp of a slow legacy site.",
                  },
                  {
                    id: "landing_optimization",
                    title: "Starter: Online Presence",
                    desc: "Fast mobile-first site with Google Maps & WhatsApp click-to-chat.",
                  },
                  {
                    id: "site_rescue",
                    title: "Site Rescue Audit (₹2,999)",
                    desc: "Speed, mobile & SEO audit—credited 100% toward a redesign.",
                  },
                  {
                    id: "other",
                    title: "Other / Custom Inquiry",
                    desc: "Not sure which fits? Describe your goal and we'll recommend the best scope.",
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateField("project_type", opt.id)}
                    className={`cursor-pointer rounded-lg border p-3.5 text-left transition-all ${
                      formData.project_type === opt.id
                        ? "border-(--text-primary) bg-(--bg-surface)"
                        : "border-(--border-subtle) hover:border-(--border-line)"
                    }`}
                  >
                    <div className="text-xs font-bold text-(--text-primary)">
                      {opt.title}
                    </div>
                    <div className="mt-1 text-[11px] text-(--text-secondary)">
                      {opt.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase">
                Budget Allocation
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  "₹2,999 (Site Rescue)",
                  "₹10k–₹15k (Starter)",
                  "₹21k–₹30k (Business)",
                  "₹42k–₹60k (Store)",
                  "₹1,00,000+ (Custom)",
                ].map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => updateField("budget_range", b)}
                    className={`rounded-md border py-2 text-xs font-semibold transition-all ${
                      formData.budget_range === b
                        ? "border-(--text-primary) bg-(--text-primary) text-(--bg-canvas)"
                        : "border-(--border-line) text-(--text-primary) hover:bg-(--bg-surface)"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="intake-target-timeline"
                className="mb-1 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase"
              >
                Target Launch Timeline
              </label>
              <select
                id="intake-target-timeline"
                value={formData.target_timeline}
                onChange={(e) => updateField("target_timeline", e.target.value)}
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3.5 py-2.5 text-sm text-(--text-primary) outline-none"
              >
                <option value="Urgent (Within 2-3 weeks)">
                  Urgent (Within 2-3 weeks)
                </option>
                <option value="Within 1-2 months">
                  Standard (Within 1-2 months)
                </option>
                <option value="Flexible / Exploring (Q2/Q3)">
                  Flexible / Exploratory
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="intake-scope-details"
                className="mb-1 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase"
              >
                Project Scope & Pain Points *
              </label>
              <textarea
                id="intake-scope-details"
                required
                rows={4}
                placeholder="What challenges are you looking to solve? (e.g. mobile conversion, sluggish loading, automated bookings, refreshed brand look...)"
                value={formData.scope_details}
                onChange={(e) => updateField("scope_details", e.target.value)}
                className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3.5 py-2.5 text-sm text-(--text-primary) outline-none focus:ring-1 focus:ring-(--text-primary)"
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-(--border-subtle) pt-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-(--text-secondary) uppercase hover:text-(--text-primary)"
            >
              <ArrowLeft className="size-3.5" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-md bg-(--text-primary) px-5 py-2.5 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90"
            >
              Continue <ArrowRight className="size-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-md bg-(--text-primary) px-6 py-2.5 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" /> Submitting...
                </>
              ) : (
                <>
                  Dispatch Inquiry <ArrowRight className="size-3.5" />
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
