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

export const DEFAULT_PRODUCT_IMAGE =
  "https://picsum.photos/seed/mount-product/600/600";

// Admin-friendly product input: description and image are optional, a
// missing https:// on the image link is added automatically, and prices
// are rounded to whole taka. Still whitelist-validated (http/https only).
export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "প্রোডাক্টের নাম দিন (কমপক্ষে ২ অক্ষর) / Product name is required")
    .max(160),
  description: z.string().trim().max(2000).optional().default(""),
  price: z
    .number({ message: "দাম দিন / Price is required" })
    .transform((value) => Math.round(value))
    .pipe(z.number().int().min(1, "দাম কমপক্ষে ৳1 হতে হবে / Price must be at least ৳1").max(10_000_000)),
  comparePrice: z
    .number()
    .transform((value) => Math.round(value))
    .pipe(z.number().int().min(1).max(10_000_000))
    .nullable()
    .optional(),
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default("")
    .transform((value) => {
      if (!value) return DEFAULT_PRODUCT_IMAGE;
      return /^https?:\/\//i.test(value) ? value : `https://${value}`;
    })
    .pipe(
      z
        .string()
        .url("ছবির লিংক ঠিক নেই / Image link is not a valid URL")
        .refine((value) => /^https:\/\//i.test(value), {
          message: "ছবির লিংক https:// দিয়ে শুরু হতে হবে / Image link must start with https://",
        }),
    ),
  category: z.string().trim().min(2).max(60),
  stock: z
    .number()
    .transform((value) => Math.max(0, Math.round(value)))
    .pipe(z.number().int().min(0).max(100_000)),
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
