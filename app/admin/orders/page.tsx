import { prisma } from "@/lib/db";
import { formatBDT } from "@/lib/api";
import { OrderStatusSelect } from "@/components/AdminActions";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: { include: { product: { select: { name: true } } } } },
    take: 100,
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Orders ({orders.length})</h1>
      {orders.length === 0 ? (
        <p className="rounded bg-white p-6 text-gray-500 shadow-sm">No orders yet.</p>
      ) : (
        <section className="overflow-x-auto rounded bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Items</th>
                <th className="p-3">Payment</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="p-3">
                    <span className="font-mono text-xs">{order.id.slice(0, 10)}…</span>
                    <br />
                    <span className="text-gray-500">
                      {order.createdAt.toLocaleDateString("en-GB")}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="font-semibold">{order.customerName}</span>
                    <br />
                    <span className="text-gray-500">{order.phone}</span>
                    <br />
                    <span className="text-gray-500">{order.address}</span>
                  </td>
                  <td className="p-3">
                    {order.items
                      .map((item) => `${item.product.name} ×${item.quantity}`)
                      .join(", ")}
                  </td>
                  <td className="p-3">{order.paymentMethod === "COD" ? "Cash on Delivery" : "bKash"}</td>
                  <td className="p-3 font-bold">{formatBDT(order.total)}</td>
                  <td className="p-3">
                    <OrderStatusSelect orderId={order.id} currentStatus={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
