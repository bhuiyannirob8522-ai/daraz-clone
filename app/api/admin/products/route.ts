import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { productSchema, slugify } from "@/lib/validation";
import { ok, badRequest, forbidden, notFound } from "@/lib/api";

// Every admin endpoint re-checks the role server-side
// (ECC security-review: authorization before sensitive operations).
export async function GET() {
  if (!(await requireAdmin())) return forbidden();
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
  return ok(products);
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) return forbidden();
  const body = await request.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return badRequest(parsed.error.issues[0]?.message ?? "Invalid product.");
  }
  const data = parsed.data;
  const baseSlug = slugify(data.name) || "product";
  let slug = baseSlug;
  let suffix = 2;
  while (await prisma.product.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix++}`;
  }
  const product = await prisma.product.create({
    data: { ...data, comparePrice: data.comparePrice ?? null, isFlashSale: data.isFlashSale ?? false, slug },
  });
  return ok(product, 201);
}

export async function PATCH(request: Request) {
  if (!(await requireAdmin())) return forbidden();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return badRequest("Product id is required.");
  const body = await request.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return badRequest(parsed.error.issues[0]?.message ?? "Invalid product.");
  }
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return notFound("Product");
  const data = parsed.data;
  const product = await prisma.product.update({
    where: { id },
    data: { ...data, comparePrice: data.comparePrice ?? null, isFlashSale: data.isFlashSale ?? false },
  });
  return ok(product);
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) return forbidden();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return badRequest("Product id is required.");
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return notFound("Product");
  // Orders keep a price snapshot; deleting a product that was ordered would
  // break order history, so refuse in that case.
  const orderItemCount = await prisma.orderItem.count({ where: { productId: id } });
  if (orderItemCount > 0) {
    return badRequest(
      "এই প্রোডাক্টে অর্ডার আছে, তাই ডিলিট করা যাবে না। Stock 0 করে দিন। / This product has orders and cannot be deleted. Set stock to 0 instead.",
    );
  }
  await prisma.product.delete({ where: { id } });
  return ok({ deleted: true });
}
