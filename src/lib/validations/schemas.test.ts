import { describe, expect, it } from "vitest";
import {
  DevReplySchema,
  InboundIntakeSchema,
  InquiryStatusSchema,
  OutboundLeadCsvSchema,
} from "./schemas";

describe("InboundIntakeSchema", () => {
  it("validates valid intake submission", () => {
    const validData = {
      name: "Alice Smith",
      email: "alice@example.com",
      company_name: "Acme Corp",
      business_type: "Retail",
      project_type: "new_app",
      budget_range: "₹21k–₹30k (Business)",
      scope_details: "We need an end-to-end ordering portal for clients.",
    };

    const parsed = InboundIntakeSchema.safeParse(validData);
    expect(parsed.success).toBe(true);
  });

  it("accepts project_type 'other'", () => {
    const parsed = InboundIntakeSchema.safeParse({
      name: "Ankur Saikia",
      email: "ankur@example.in",
      company_name: "Brahmaputra Crafts",
      business_type: "Other Commercial",
      project_type: "other",
      budget_range: "₹21k–₹30k (Business)",
      scope_details: "Need a custom inquiry portal for wholesale buyers.",
    });
    expect(parsed.success).toBe(true);
  });

  it("fails when email is invalid or scope details are too short", () => {
    const invalidData = {
      name: "A",
      email: "not-an-email",
      company_name: "A",
      business_type: "X",
      project_type: "invalid_type",
      budget_range: "free",
      scope_details: "too short",
    };

    const parsed = InboundIntakeSchema.safeParse(invalidData);
    expect(parsed.success).toBe(false);
  });
});

describe("OutboundLeadCsvSchema", () => {
  it("normalizes boolean strings for has_website correctly", () => {
    const rowWithYes = {
      company_name: "Joe's Cafe",
      business_type: "Restaurant",
      location: "Austin, TX",
      has_website: "yes",
    };
    const rowWithFalse = {
      company_name: "Sam's Barber",
      business_type: "Barbershop",
      location: "Seattle, WA",
      has_website: "0",
    };

    const parsedYes = OutboundLeadCsvSchema.safeParse(rowWithYes);
    const parsedFalse = OutboundLeadCsvSchema.safeParse(rowWithFalse);

    expect(parsedYes.success).toBe(true);
    if (parsedYes.success) {
      expect(parsedYes.data.has_website).toBe(true);
    }

    expect(parsedFalse.success).toBe(true);
    if (parsedFalse.success) {
      expect(parsedFalse.data.has_website).toBe(false);
    }
  });
});

describe("DevReplySchema", () => {
  it("validates dev reply payload", () => {
    const validReply = {
      inquiry_id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      client_email: "client@domain.com",
      subject: "Your project estimate",
      body: "Hello, we reviewed your inquiry and prepared a breakdown.",
    };

    const result = DevReplySchema.safeParse(validReply);
    expect(result.success).toBe(true);
  });
});

describe("InquiryStatusSchema", () => {
  it("accepts only active lifecycle statuses", () => {
    expect(InquiryStatusSchema.safeParse("request").success).toBe(true);
    expect(InquiryStatusSchema.safeParse("closed").success).toBe(true);
    expect(InquiryStatusSchema.safeParse("pending_review").success).toBe(false);
    expect(InquiryStatusSchema.safeParse("reviewed").success).toBe(false);
  });
});
