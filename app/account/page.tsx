import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatBDT } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account");

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: { include: { product: { select: { name: true } } } } },
  });

  return (
    <div className="space-y-4">
      <section className="rounded bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold">Hello, {user.name}</h1>
        <p className="text-sm text-gray-500">
          {user.email} · {user.role}
        </p>
        {user.role === "ADMIN" && (
          <Link
            href="/admin"
            className="mt-3 inline-block rounded bg-[#f85606] px-4 py-2 font-semibold text-white"
          >
            Open Admin Panel
          </Link>
        )}
      </section>

      <section className="rounded bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold">My Orders</h2>
        {orders.length === 0 ? (
          <p className="mt-2 text-gray-500">
            No orders yet. <Link href="/" className="font-semibold text-[#f85606]">Start shopping →</Link>
          </p>
        ) : (
          <ul className="mt-3 divide-y">
            {orders.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center gap-2 py-3 text-sm">
                <Link href={`/order/${order.id}`} className="font-mono text-[#f85606]">
                  {order.id.slice(0, 10)}…
                </Link>
                <span className="text-gray-500">
                  {order.items.map((item) => `${item.product.name} ×${item.quantity}`).join(", ")}
                </span>
                <span className="ml-auto font-bold">{formatBDT(order.total)}</span>
                <span className="rounded bg-orange-100 px-2 py-0.5 font-semibold text-[#f85606]">
                  {order.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
