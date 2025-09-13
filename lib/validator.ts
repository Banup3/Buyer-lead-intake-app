import { z } from "zod";

export const buyerBase = z.object({
  fullName: z.string().min(2).max(80),
  email: z.string().email().optional().or(z.literal("")).transform(v => v || undefined),
  phone: z.string()
    .regex(/^\d{10,15}$/, "Phone must be 10-15 digits"),
  city: z.enum(["Chandigarh","Mohali","Zirakpur","Panchkula","Other"]),
  propertyType: z.enum(["Apartment","Villa","Plot","Office","Retail"]),
  bhk: z.enum(["1","2","3","4","Studio"]).optional(),
  purpose: z.enum(["Buy","Rent"]),
  budgetMin: z.number().int().nonnegative().optional().nullable(),
  budgetMax: z.number().int().nonnegative().optional().nullable(),
  timeline: z.enum(["0-3m","3-6m",">6m","Exploring"]),
  source: z.enum(["Website","Referral","Walk-in","Call","Other"]),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(["New","Qualified","Contacted","Visited","Negotiation","Converted","Dropped"]).optional()
});

export const createBuyerSchema = buyerBase.superRefine((data, ctx) => {
  // bhk required for Apartment|Villa
  if (["Apartment","Villa"].includes(data.propertyType) && !data.bhk) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "BHK is required for Apartment/Villa",
      path: ["bhk"]
    });
  }
  // budgets
  const min = data.budgetMin ?? undefined;
  const max = data.budgetMax ?? undefined;
  if (min != null && max != null && max < min) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "budgetMax must be >= budgetMin",
      path: ["budgetMax"]
    });
  }
});

export type CreateBuyerInput = z.infer<typeof createBuyerSchema>;
