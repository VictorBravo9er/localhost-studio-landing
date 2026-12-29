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

export interface ServicePillar {
  id: string;
  title: string;
  shortDescription: string;
  examples: string[];
  outcome: string;
}

export interface ProblemItem {
  id: string;
  text: string;
}

export interface PricingService {
  service: string;
  startingPriceUsd: string;
  scopeSignal: string;
}

export interface PerformanceProof {
  headline: string;
  supportingCopy: string;
  heroStat: string;
  supportingStat: string;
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
        "We meet you at your shop in Sibsagar, Dibrugarh, or Jorhat, no endless remote-only calls.",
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

  // --- Playbook alignment: global business-systems positioning ---
  // Local Upper Assam context is retained as a market note where relevant.

  positioning: {
    headline: "Your business deserves better systems.",
    supportingCopy:
      "We improve websites, automate everyday workflows and connect the systems behind growing businesses — so your team spends less time managing processes and more time moving the business forward.",
    primaryCta: "Book a Call",
    secondaryCta: "Explore Our Work",
  },

  servicePillars: [
    {
      id: "digital-experience",
      title: "Digital Experience",
      shortDescription:
        "Upgrade, rebuild and optimize the digital experiences customers use to discover and engage with your business.",
      examples: [
        "Website upgrades and redesigns",
        "New website and ecommerce builds",
        "UX and conversion journey improvements",
        "Mobile responsiveness, accessibility and performance",
        "Technical SEO foundations, analytics and integrations",
      ],
      outcome: "A faster, clearer and more effective digital front door.",
    },
    {
      id: "business-automation",
      title: "Business Automation",
      shortDescription:
        "Remove repetitive manual work by connecting the tools, people and steps involved in everyday business processes.",
      examples: [
        "Lead capture, routing and follow-up",
        "Customer onboarding and notifications",
        "Order, invoice and document workflows",
        "Data synchronization between business tools",
        "Approval flows, scheduled tasks and reporting",
      ],
      outcome:
        "Less repetitive administration, fewer handoff gaps and more consistent execution.",
    },
    {
      id: "business-control-systems",
      title: "Business Control Systems",
      shortDescription:
        "Bring important business operations into connected systems that make activity, status and performance easier to manage.",
      examples: [
        "Operational dashboards and management views",
        "CRM, order and inventory workflows",
        "Role-based access and internal tools",
        "Reporting and cross-system visibility",
        "Custom portals and end-to-end business applications",
      ],
      outcome:
        "Better operational visibility and control. (Not a full ERP replacement unless in scope.)",
    },
  ],

  problems: [
    {
      id: "scattered-enquiries",
      text: "Enquiries are scattered across forms, email and messaging apps.",
    },
    {
      id: "manual-copying",
      text: "Staff copy information between spreadsheets and tools.",
    },
    {
      id: "manual-chasing",
      text: "Orders, customer updates or approvals require manual chasing.",
    },
    {
      id: "dated-website",
      text: "The website looks dated, loads slowly or fails to convert.",
    },
    {
      id: "no-operational-visibility",
      text: "Owners cannot see operational status without asking several people.",
    },
  ],

  pricing: {
    intro:
      "Published global USD starting prices filter out very small or mismatched enquiries. Each project is quoted after discovery; final quotes follow a discovery call and written scope. India-based projects are scoped to a locally appropriate budget rather than a blanket discount.",
    services: [
      {
        service: "Digital Experience",
        startingPriceUsd: "From $1,500",
        scopeSignal:
          "Focused website upgrade, redesign or compact business website. Larger rebuilds, ecommerce and complex integrations are quoted separately.",
      },
      {
        service: "Performance Improvement",
        startingPriceUsd: "From $500",
        scopeSignal:
          "Audit plus a defined optimization sprint for one website. Complex WordPress stacks, hosting issues and ongoing monitoring cost more.",
      },
      {
        service: "Business Automation",
        startingPriceUsd: "From $1,500",
        scopeSignal:
          "One clearly scoped workflow with agreed triggers, integrations, exception handling and handover.",
      },
      {
        service: "Business Control System",
        startingPriceUsd: "From $4,000",
        scopeSignal:
          "A small custom operational system or dashboard with defined users, data sources and workflows. Larger platforms are custom-scoped.",
      },
      {
        service: "Ongoing Care",
        startingPriceUsd: "From $150/month",
        scopeSignal:
          "Defined maintenance, monitoring or improvement allocation. Hosting, software licences and third-party usage billed separately.",
      },
    ],
    indiaNote:
      "India/local pricing approach: offer locally scoped quotations (e.g. approximately ₹35,000+ for a focused website upgrade, ₹75,000+ for a compact rebuild, ₹40,000+ for a single workflow automation and ₹1.5 lakh+ for a small custom control system). These are test prices, not fixed commitments.",
  },

  performanceProof: {
    headline:
      "Performance improvements backed by real implementation experience.",
    supportingCopy:
      "We have optimized more than 200 WordPress websites, focusing on faster mobile experiences, cleaner front-end delivery and measurable performance improvements.",
    heroStat: "200+",
    heroStatLabel: "WordPress sites optimized",
    supportingStat: "up to +100",
    supportingStatLabel:
      "PageSpeed points on selected projects, where verified (not a guaranteed or average outcome)",
  },
} as const;
