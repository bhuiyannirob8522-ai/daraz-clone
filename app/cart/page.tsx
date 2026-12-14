"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { formatBDT } from "@/lib/api";

export default function CartPage() {
  const { items, subtotal, setQuantity, removeItem } = useCart();
  const deliveryCharge = subtotal >= 1000 || subtotal === 0 ? 0 : 60;

  if (items.length === 0) {
    return (
      <div className="rounded bg-white p-10 text-center shadow-sm">
        <p className="text-5xl">🛒</p>
        <h1 className="mt-3 text-xl font-bold">Your cart is empty</h1>
        <Link
          href="/"
          className="mt-4 inline-block rounded bg-[#f85606] px-6 py-2 font-semibold text-white"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <section className="space-y-2 md:col-span-2">
        <h1 className="text-2xl font-bold">Shopping Cart</h1>
        {items.map((item) => (
          <div key={item.productId} className="flex gap-3 rounded bg-white p-3 shadow-sm">
            <Image
              src={item.imageUrl}
              alt={item.name}
              width={80}
              height={80}
              className="rounded object-cover"
            />
            <div className="flex-1">
              <Link href={`/products/${item.slug}`} className="font-semibold hover:text-[#f85606]">
                {item.name}
              </Link>
              <p className="font-bold text-[#f85606]">{formatBDT(item.price)}</p>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex items-center rounded border">
                  <button
                    type="button"
                    className="px-2 py-1"
                    onClick={() => setQuantity(item.productId, item.quantity - 1)}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="w-8 text-center">{item.quantity}</span>
                  <button
                    type="button"
                    className="px-2 py-1"
                    onClick={() => setQuantity(item.productId, item.quantity + 1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  className="text-sm text-red-600 underline"
                >
                  Remove
                </button>
              </div>
            </div>
            <p className="font-bold">{formatBDT(item.price * item.quantity)}</p>
          </div>
        ))}
      </section>

      <aside className="h-fit rounded bg-white p-4 shadow-sm">
        <h2 className="text-lg font-bold">Order Summary</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatBDT(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>{deliveryCharge === 0 ? "FREE" : formatBDT(deliveryCharge)}</dd>
          </div>
          <div className="flex justify-between border-t pt-2 text-base font-bold">
            <dt>Total</dt>
            <dd className="text-[#f85606]">{formatBDT(subtotal + deliveryCharge)}</dd>
          </div>
        </dl>
        <Link
          href="/checkout"
          className="mt-4 block rounded bg-[#f85606] py-2.5 text-center font-bold text-white"
        >
          Proceed to Checkout
        </Link>
      </aside>
    </div>
  );
}
