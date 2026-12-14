import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { orderStatusSchema } from "@/lib/validation";
import { ok, badRequest, forbidden, notFound } from "@/lib/api";

export async function GET() {
  if (!(await requireAdmin())) return forbidden();
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: { include: { product: { select: { name: true } } } } },
    take: 100,
  });
  return ok(orders);
}

export async function PATCH(request: Request) {
  if (!(await requireAdmin())) return forbidden();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return badRequest("Order id is required.");
  const body = await request.json().catch(() => null);
  const parsed = orderStatusSchema.safeParse(body);
  if (!parsed.success) return badRequest("Invalid order status.");
  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) return notFound("Order");
  const order = await prisma.order.update({
    where: { id },
    data: { status: parsed.data.status },
  });
  return ok(order);
}
