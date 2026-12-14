import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ok, forbidden } from "@/lib/api";

// Operator questions first (ECC skills/dashboard-builder):
// How much revenue? How many orders are waiting? What is running out?
export async function GET() {
  if (!(await requireAdmin())) return forbidden();
  const [orderCount, pendingCount, productCount, userCount, revenue, lowStock] =
    await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.product.count(),
      prisma.user.count(),
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { not: "CANCELLED" } },
      }),
      prisma.product.findMany({
        where: { stock: { lt: 10 } },
        orderBy: { stock: "asc" },
        take: 5,
        select: { id: true, name: true, stock: true },
      }),
    ]);
  return ok({
    orderCount,
    pendingCount,
    productCount,
    userCount,
    revenue: revenue._sum.total ?? 0,
    lowStock,
  });
}
