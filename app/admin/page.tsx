import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatBDT } from "@/lib/api";

// Dashboard answers operator questions first (ECC skills/dashboard-builder):
// revenue? orders waiting? stock running out? latest activity?
export default async function AdminDashboardPage() {
  const [orderCount, pendingCount, productCount, userCount, revenue, lowStock, recentOrders] =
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
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, customerName: true, total: true, status: true, createdAt: true },
      }),
    ]);

  const statCards = [
    { label: "Total Revenue", value: formatBDT(revenue._sum.total ?? 0), icon: "💰" },
    { label: "Total Orders", value: String(orderCount), icon: "🧾" },
    { label: "Pending Orders", value: String(pendingCount), icon: "⏳" },
    { label: "Products", value: String(productCount), icon: "📦" },
    { label: "Users", value: String(userCount), icon: "👥" },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {statCards.map((card) => (
          <div key={card.label} className="rounded bg-white p-4 shadow-sm">
            <p className="text-2xl">{card.icon}</p>
            <p className="mt-1 text-xl font-extrabold">{card.value}</p>
            <p className="text-sm text-gray-500">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded bg-white p-4 shadow-sm">
          <h2 className="font-bold">⚠️ Low Stock (under 10)</h2>
          {lowStock.length === 0 ? (
            <p className="mt-2 text-sm text-gray-500">All products are well stocked.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {lowStock.map((product) => (
                <li key={product.id} className="flex justify-between">
                  <span>{product.name}</span>
                  <span className="font-bold text-red-600">{product.stock} left</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/products" className="mt-3 inline-block font-semibold text-[#f85606]">
            Manage products →
          </Link>
        </section>

        <section className="rounded bg-white p-4 shadow-sm">
          <h2 className="font-bold">Recent Orders</h2>
          {recentOrders.length === 0 ? (
            <p className="mt-2 text-sm text-gray-500">No orders yet.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {recentOrders.map((order) => (
                <li key={order.id} className="flex justify-between gap-2">
                  <span>
                    {order.customerName} ·{" "}
                    <span className="font-semibold text-[#f85606]">{order.status}</span>
                  </span>
                  <span className="font-bold">{formatBDT(order.total)}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/orders" className="mt-3 inline-block font-semibold text-[#f85606]">
            View all orders →
          </Link>
        </section>
      </div>
    </div>
  );
}
