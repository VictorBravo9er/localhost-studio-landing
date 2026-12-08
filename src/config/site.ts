export interface BuildPackage {
  id: string;
  name: string;
  regularPrice: string;
  foundingPrice?: string;
  cadence?: string;
  description: string;
  highlights: string[];
  featured?: boolean;
}

export interface CarePlan {
  id: string;
  name: string;
  monthlyPrice: string;
  yearlyNote: string;
  description: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  location: string;
  status: "live" | "founding-slot";
  summary: string;
  tags: string[];
}

export const SITE_CONFIG = {
  brand: {
    name: "LocalHost Studio",
    shortName: "LocalHost",
    promptPrefix: "localhost:~$",
    tagline: "Your shop, online. Built close to home.",
    domain: "localhoststudio.app",
    url: "https://localhoststudio.app",
    email: "hello@localhoststudio.app",
    whatsappNumber: "+919000000000",
    whatsappDisplay: "+91 90000 00000",
    whatsappUrl:
      "https://wa.me/919000000000?text=Hi%20LocalHost%20Studio%2C%20I%20would%20like%20to%20discuss%20a%20website%20for%20my%20business.",
  },

  location: {
    region: "Upper Assam",
    state: "Assam",
    country: "India",
    cities: ["Sibsagar", "Dibrugarh", "Jorhat"] as const,
    serviceAreaText: "Sibsagar, Dibrugarh & Jorhat (Upper Assam)",
  },

  founders: [
    {
      name: "RickSnap",
      role: "Co-Founder & Full-Stack Engineer",
      bio: "Designs and engineers fast, mobile-first storefronts, WhatsApp/UPI workflows, and custom web apps.",
    },
    {
      name: "VictorBravo9er",
      role: "Co-Founder & Systems Architect",
      bio: "Leads local SEO, reliability, analytics, and bilingual Assamese & English digital experiences.",
    },
  ],

  differentiators: [
    {
      title: "In-Town Shop Visits",
      description:
        "We meet you at your shop in Sibsagar, Dibrugarh, or Jorhat—no endless remote-only calls.",
    },
    {
      title: "Assamese & English",
      description:
        "Bilingual copy and navigation so both local regulars and visitors feel right at home.",
    },
    {
      title: "WhatsApp & UPI Built-In",
      description:
        "Direct WhatsApp ordering, click-to-chat enquiries, and UPI-ready payment flows out of the box.",
    },
    {
      title: "Fixed Upfront Pricing",
      description:
        "Clear rupee packages with no surprise agency retainers or hidden hosting markups.",
    },
  ],

  targetBusinesses: [
    "Restaurants & Cafes",
    "Homestays & Hotels",
    "Clinics & Diagnostics",
    "Coaching Centres",
    "Jewellers",
    "Handloom & Textile",
    "Sweet Shops",
    "Hardware & Electronics",
  ],

  foundingOffer: {
    badge: "Founding-Client Offer · 30% Off",
    headline: "30% off all build packages through March 2027",
    details:
      "Available to our first founding clients in Upper Assam in exchange for a brief case study, testimonial, and social post.",
    validThrough: "March 2027",
    discountPercent: 30,
  },

  packages: [
    {
      id: "starter",
      name: "Starter: Online Presence",
      regularPrice: "₹14,999",
      foundingPrice: "₹10,499",
      description:
        "A clean, fast mobile-first website with Google Maps, WhatsApp click-to-chat, and bilingual Assamese/English support.",
      highlights: [
        "Mobile-first single or 3-page site",
        "Google Business Profile & local SEO setup",
        "WhatsApp click-to-chat & call CTA",
        "Assamese & English copy support",
      ],
    },
    {
      id: "business",
      name: "Business",
      regularPrice: "₹29,999",
      foundingPrice: "₹20,999",
      featured: true,
      description:
        "Full multi-page website for growing local businesses with service catalogues, enquiry forms, and booking/WhatsApp flows.",
      highlights: [
        "Up to 6 custom pages & service catalogue",
        "WhatsApp ordering & structured enquiry form",
        "Local SEO schema for Sibsagar / Dibrugarh / Jorhat",
        "Speed optimization & analytics",
      ],
    },
    {
      id: "store",
      name: "Store",
      regularPrice: "₹59,999",
      foundingPrice: "₹41,999",
      description:
        "Complete online storefront with product catalogue, cart, UPI payment integration, and WhatsApp order notifications.",
      highlights: [
        "Product catalogue & category filters",
        "UPI & online checkout integration",
        "WhatsApp order alerts & inventory basics",
        "In-town onboarding & staff walkthrough",
      ],
    },
    {
      id: "custom-app",
      name: "Custom App",
      regularPrice: "From ₹1,00,000",
      description:
        "Tailored web applications, booking portals, or internal dashboards built for your exact shop or clinic workflow.",
      highlights: [
        "Custom database & user roles",
        "Automated WhatsApp / email notifications",
        "Dedicated architecture & milestone delivery",
      ],
    },
    {
      id: "site-rescue",
      name: "Site Rescue Audit",
      regularPrice: "₹2,999",
      description:
        "A focused teardown of your existing slow or broken site—credited 100% toward a redesign if you build with us.",
      highlights: [
        "Speed, mobile & SEO health report",
        "Actionable fix list in plain language",
        "₹2,999 credited toward any build package",
      ],
    },
  ] satisfies BuildPackage[],

  carePlans: {
    statusLabel: "Coming Soon",
    note: "Optional monthly care plans (15% off when billed yearly).",
    plans: [
      {
        id: "care-basic",
        name: "Basic",
        monthlyPrice: "₹2,000/mo",
        yearlyNote: "15% off yearly",
        description:
          "Uptime monitoring, SSL, backups, and minor text/photo updates.",
      },
      {
        id: "care-standard",
        name: "Standard",
        monthlyPrice: "₹4,500/mo",
        yearlyNote: "15% off yearly",
        description:
          "Everything in Basic plus monthly SEO checks and seasonal offer updates.",
      },
      {
        id: "care-store",
        name: "Store / App",
        monthlyPrice: "₹9,000/mo",
        yearlyNote: "15% off yearly",
        description:
          "Priority support, catalogue/feature updates, and database health monitoring.",
      },
    ] satisfies CarePlan[],
  },

  portfolio: [
    {
      id: "localhost-studio",
      title: "LocalHost Studio",
      category: "Studio Flagship",
      location: "Sibsagar, Upper Assam",
      status: "live",
      summary:
        "Our own fast, bilingual-ready web presence with structured local SEO, transparent ₹ pricing, and direct WhatsApp + intake routing.",
      tags: ["React 19", "TypeScript", "Local SEO", "WhatsApp CTA"],
    },
    {
      id: "founding-slot-1",
      title: "Founding Client Slot #1",
      category: "30% Founding Offer Open",
      location: "Sibsagar / Dibrugarh / Jorhat",
      status: "founding-slot",
      summary:
        "Reserved for an Upper Assam restaurant, cafe, homestay, or clinic ready to launch with 30% off.",
      tags: ["30% Off", "Case Study", "In-Town Visit"],
    },
    {
      id: "founding-slot-2",
      title: "Founding Client Slot #2",
      category: "30% Founding Offer Open",
      location: "Sibsagar / Dibrugarh / Jorhat",
      status: "founding-slot",
      summary:
        "Reserved for a local jeweller, handloom/textile store, sweet shop, or coaching centre.",
      tags: ["30% Off", "WhatsApp + UPI", "Bilingual"],
    },
    {
      id: "founding-slot-3",
      title: "Founding Client Slot #3",
      category: "30% Founding Offer Open",
      location: "Sibsagar / Dibrugarh / Jorhat",
      status: "founding-slot",
      summary:
        "Reserved for a local hardware/electronics shop or growing business needing a Site Rescue or fresh build.",
      tags: ["30% Off", "Fixed Pricing", "Local Support"],
    },
  ] satisfies PortfolioItem[],
} as const;
