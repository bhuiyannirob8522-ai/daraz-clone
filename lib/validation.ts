import { z } from "zod";

// Every external input is validated with a schema before use
// (ECC skills/security-review: whitelist validation, no raw input in queries).
export const signupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(160),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(160),
  password: z.string().min(1).max(128),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  // Bangladeshi mobile: 01XXXXXXXXX (optionally +8801...)
  phone: z
    .string()
    .trim()
    .regex(/^(?:\+?880)?01[3-9]\d{8}$/, "Enter a valid Bangladeshi mobile number"),
  address: z.string().trim().min(8).max(300),
  paymentMethod: z.literal("COD").default("COD"), // Cash on Delivery only
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(50),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().min(2).max(2000),
  price: z.number().int().min(1).max(10_000_000),
  comparePrice: z.number().int().min(1).max(10_000_000).nullable().optional(),
  imageUrl: z.string().trim().url().max(500),
  category: z.string().trim().min(2).max(60),
  stock: z.number().int().min(0).max(100_000),
  isFlashSale: z.boolean().optional(),
});

export const orderStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]),
});

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
