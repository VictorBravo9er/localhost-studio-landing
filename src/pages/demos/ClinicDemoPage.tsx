import {
  CalendarCheck,
  Clock,
  MapPin,
  MessageCircle,
  PhoneCall,
  Stethoscope,
  UserCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import DemoBanner from "@/components/DemoBanner";
import { SITE_CONFIG } from "@/config/site";

const SERVICES = [
  {
    name: "Dental Checkup & Digital X-Ray",
    fee: "₹400",
    duration: "20 mins",
    detail: "Complete oral exam with digital imaging and treatment plan.",
  },
  {
    name: "Ultrasonic Scaling & Polishing",
    fee: "₹1,200",
    duration: "35 mins",
    detail: "Gentle plaque & stain removal for healthy gums.",
  },
  {
    name: "Painless Root Canal Treatment",
    fee: "From ₹3,500",
    duration: "45 mins",
    detail: "Single-sitting rotary RCT under local anesthesia.",
  },
  {
    name: "Kids Dental Care & Braces Consult",
    fee: "₹500",
    duration: "25 mins",
    detail: "Cavity prevention, fluoride care, and orthodontic alignment.",
  },
];

const TIME_SLOTS = [
  "Morning (10:00 AM – 1:00 PM)",
  "Afternoon (2:30 PM – 5:00 PM)",
  "Evening (5:30 PM – 8:00 PM)",
] as const;

export default function ClinicDemoPage() {
  const [selectedService, setSelectedService] = useState(SERVICES[0].name);
  const [selectedSlot, setSelectedSlot] = useState<string>(TIME_SLOTS[0]);

  useEffect(() => {
    document.title =
      "Brahmaputra Dental & Smile Care · Dibrugarh | Sample Demo · LocalHost Studio";
    window.scrollTo(0, 0);
  }, []);

  const buildBookingUrl = () => {
    const text = encodeURIComponent(
      `Hi Brahmaputra Dental Care (Sample Demo), I'd like to book an appointment:\nService: ${selectedService}\nPreferred Slot: ${selectedSlot}`,
    );
    const digits = SITE_CONFIG.brand.whatsappNumber.replace(/\D/g, "");
    return `https://wa.me/${digits}?text=${text}`;
  };

  return (
    <div className="min-h-screen bg-[#F5F7F8] text-[#1D2939]">
      <DemoBanner activeDemo="clinic" />

      <main className="mx-auto max-w-3xl px-4 pt-6 pb-16">
        {/* Clinic Header */}
        <section className="rounded-2xl border border-[#D0D9E0] bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
            <Stethoscope className="size-3" />
            Dental &amp; Implant Clinic &bull; Dibrugarh
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-[#101828]">
            Brahmaputra Dental &amp; Smile Care
          </h1>
          <p className="mt-1.5 text-sm text-[#475467]">
            Gentle, family-friendly dental care in the heart of Dibrugarh.
            Same-day emergency slots and transparent treatment fees.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#EAECF0] pt-4 text-xs text-[#475467] sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-teal-700" />
              <span>Mancotta Road, near Chowkidinghee, Dibrugarh 786001</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="size-4 shrink-0 text-teal-700" />
              <span>Mon – Sat &bull; 9:30 AM – 8:00 PM</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={buildBookingUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
            >
              <MessageCircle className="size-4" />
              Book on WhatsApp
            </a>
            <a
              href={`tel:${SITE_CONFIG.brand.whatsappNumber}`}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D0D9E0] bg-white px-4 py-2.5 text-xs font-semibold text-[#101828] transition-colors hover:bg-[#F2F4F7]"
            >
              <PhoneCall className="size-4 text-teal-700" />
              Emergency Call
            </a>
          </div>
        </section>

        {/* Doctor Profile */}
        <section className="mt-6 rounded-2xl border border-[#D0D9E0] bg-white p-5">
          <div className="flex items-start gap-3.5">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-teal-100 font-serif text-base font-bold text-teal-900">
              AB
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-lg font-bold text-[#101828]">
                  Dr. Ananya Baruah, BDS, MDS
                </h2>
                <span className="inline-flex items-center gap-1 rounded bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                  <UserCheck className="size-3" />
                  11+ Yrs Experience
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#475467]">
                Conservative Dentistry &amp; Endodontics specialist. Speaks
                Assamese, English, and Hindi for comfortable patient
                consultations.
              </p>
            </div>
          </div>
        </section>

        {/* Services & Transparent Fees */}
        <section className="mt-6">
          <h2 className="font-serif text-xl font-bold text-[#101828]">
            Treatments &amp; Transparent Fees
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SERVICES.map((service) => {
              const isSelected = selectedService === service.name;
              return (
                <button
                  key={service.name}
                  type="button"
                  onClick={() => setSelectedService(service.name)}
                  className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? "border-teal-700 bg-teal-50/60"
                      : "border-[#D0D9E0] bg-white hover:border-teal-400"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-sm font-bold text-[#101828]">
                      {service.name}
                    </h3>
                    <span className="shrink-0 text-xs font-bold text-teal-800">
                      {service.fee}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#475467]">
                    {service.detail}
                  </p>
                  <p className="mt-2 text-[11px] text-[#667085]">
                    Est. {service.duration}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Quick Slot Selector */}
        <section className="mt-6 rounded-2xl border border-[#D0D9E0] bg-white p-5">
          <div className="flex items-center gap-2">
            <CalendarCheck className="size-4 text-teal-700" />
            <h2 className="font-serif text-lg font-bold text-[#101828]">
              Request Appointment Slot
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#475467]">
            Selected treatment:{" "}
            <strong className="text-[#101828]">{selectedService}</strong>
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedSlot(slot)}
                className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-[11px] transition-colors ${
                  selectedSlot === slot
                    ? "border-teal-700 bg-teal-700 font-semibold text-white"
                    : "border-[#D0D9E0] bg-[#F9FAFB] text-[#344054] hover:bg-[#F2F4F7]"
                }`}
              >
                {slot}
              </button>
            ))}
          </div>

          <a
            href={buildBookingUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
          >
            <MessageCircle className="size-4" />
            Confirm Slot via WhatsApp
          </a>
        </section>
      </main>
    </div>
  );
}
