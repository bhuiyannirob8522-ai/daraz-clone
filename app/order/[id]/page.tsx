import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatBDT } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  });
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-2xl rounded bg-white p-6 shadow-sm">
      <p className="text-center text-5xl">✅</p>
      <h1 className="mt-3 text-center text-2xl font-bold">Order placed successfully!</h1>
      <p className="mt-1 text-center text-sm text-gray-500">
        Order ID: <span className="font-mono">{order.id}</span> · Status:{" "}
        <span className="font-semibold text-[#f85606]">{order.status}</span>
      </p>

      <ul className="mt-6 space-y-2 border-t pt-4 text-sm">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-2">
            <span>
              {item.product.name} × {item.quantity}
            </span>
            <span>{formatBDT(item.unitPrice * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex justify-between border-t pt-3 font-bold">
        <span>Total ({order.paymentMethod === "COD" ? "Cash on Delivery" : "bKash"})</span>
        <span className="text-[#f85606]">{formatBDT(order.total)}</span>
      </div>

      <div className="mt-4 rounded bg-orange-50 p-3 text-sm text-gray-700">
        <p>
          <strong>Deliver to:</strong> {order.customerName}, {order.phone}
        </p>
        <p>{order.address}</p>
        <p className="mt-1">We will call you to confirm before delivery (2–5 days).</p>
      </div>

      <Link
        href="/"
        className="mt-6 block rounded bg-[#f85606] py-2.5 text-center font-bold text-white"
      >
        Continue Shopping
      </Link>
    </div>
  );
}
