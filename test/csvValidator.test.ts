import { describe, it, expect } from "vitest";
import { createBuyerSchema } from "../lib/validator";

describe("CSV row validator", () => {
  it("rejects bhk when Apartment but missing bhk", () => {
    const input = {
      fullName: "A",
      phone: "9876543210",
      city: "Chandigarh",
      propertyType: "Apartment",
      purpose: "Buy",
      timeline: "0-3m",
      source: "Website"
    };
    const res = createBuyerSchema.safeParse({ ...input, fullName: "Ab" });
    expect(res.success).toBe(false);
    if (!res.success) {
      const messages = res.error.errors.map(e => e.message);
      expect(messages.join(" ")).toContain("BHK is required");
    }
  });

  it("accepts valid input", () => {
    const valid = {
      fullName: "Test User",
      phone: "9876543210",
      city: "Mohali",
      propertyType: "Villa",
      bhk: "3",
      purpose: "Buy",
      timeline: "3-6m",
      source: "Website"
    };
    const res = createBuyerSchema.safeParse(valid);
    expect(res.success).toBe(true);
  });
});
