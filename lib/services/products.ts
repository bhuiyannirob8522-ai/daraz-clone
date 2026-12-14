import { prisma } from "../db";

// Repository/service layer (ECC skills/backend-patterns): route handlers and
// pages call these; Prisma queries live here, not scattered in components.
export async function listProducts(options: {
  category?: string;
  search?: string;
  flashSaleOnly?: boolean;
  limit?: number;
}) {
  return prisma.product.findMany({
    where: {
      ...(options.category ? { category: options.category } : {}),
      ...(options.flashSaleOnly ? { isFlashSale: true } : {}),
      ...(options.search
        ? {
            OR: [
              { name: { contains: options.search } },
              { category: { contains: options.search } },
              { description: { contains: options.search } },
            ],
          }
        : {}),
    },
    orderBy: [{ soldCount: "desc" }, { createdAt: "desc" }],
    take: options.limit ?? 60,
  });
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({ where: { slug } });
}

export async function getRelatedProducts(category: string, excludeSlug: string) {
  return prisma.product.findMany({
    where: { category, slug: { not: excludeSlug } },
    orderBy: { soldCount: "desc" },
    take: 4,
  });
}
