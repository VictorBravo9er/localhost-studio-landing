import { z } from "zod";

export const InquiryStatusSchema = z.enum([
  "request",
  "replied",
  "in_progress",
  "completed",
  "closed",
]);

export type InquiryStatus = z.infer<typeof InquiryStatusSchema>;

export const InboundIntakeSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please provide a valid email address"),
  phone: z.string().optional().default(""),
  company_name: z.string().min(2, "Company / Business name is required"),
  website: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  business_type: z.string().min(2, "Business category is required"),
  project_type: z.enum([
    "new_app",
    "upgrade_redesign",
    "landing_optimization",
    "site_rescue",
    "other",
  ]),
  budget_range: z.enum([
    "₹2,999 (Site Rescue)",
    "₹10k–₹15k (Starter)",
    "₹21k–₹30k (Business)",
    "₹42k–₹60k (Store)",
    "₹1,00,000+ (Custom)",
  ]),
  target_timeline: z.string().optional().default("Within 1-2 months"),
  scope_details: z
    .string()
    .min(
      15,
      "Please share at least a sentence or two about your project needs",
    ),
  website_hp: z.string().optional().default(""),
});

export type InboundIntakeInput = z.infer<typeof InboundIntakeSchema>;

export const OutboundLeadCsvSchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  owner_name: z.string().optional().default(""),
  contact_email: z.string().email().optional().or(z.literal("")),
  contact_phone: z.string().optional().default(""),
  has_website: z.preprocess((val) => {
    if (typeof val === "boolean") return val;
    if (typeof val === "string") {
      const lower = val.trim().toLowerCase();
      return lower === "true" || lower === "yes" || lower === "1";
    }
    return false;
  }, z.boolean()),
  current_website_url: z.string().optional().default(""),
  business_type: z.string().min(1, "Business type is required"),
  location: z.string().min(1, "Location is required"),
  notes_and_pain_points: z.string().optional().default(""),
});

export type OutboundLeadCsvRow = z.infer<typeof OutboundLeadCsvSchema>;

export const DevReplySchema = z.object({
  inquiry_id: z.string().uuid("Invalid inquiry ID"),
  client_email: z.string().email("Invalid client email"),
  subject: z.string().min(3, "Subject line is required"),
  body: z.string().min(10, "Reply body is required"),
});

export type DevReplyInput = z.infer<typeof DevReplySchema>;
