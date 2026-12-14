"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { formatBDT } from "@/lib/api";

// Controlled form with client validation + server re-validation
// (ECC frontend-patterns form handling + security-review input validation).
export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const router = useRouter();
  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    address: "",
    paymentMethod: "COD" as "COD" | "BKASH",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const deliveryCharge = subtotal >= 1000 || subtotal === 0 ? 0 : 60;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorMessage("");
    if (!/^(?:\+?880)?01[3-9]\d{8}$/.test(formData.phone.trim())) {
      setErrorMessage("Enter a valid Bangladeshi mobile number (01XXXXXXXXX).");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });
      const body = await response.json();
      if (!response.ok) {
        setErrorMessage(body.error?.message ?? "Could not place the order.");
        return;
      }
      clearCart();
      router.push(`/order/${body.data.id}`);
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded bg-white p-10 text-center shadow-sm">
        <h1 className="text-xl font-bold">Your cart is empty</h1>
        <Link href="/" className="mt-3 inline-block font-semibold text-[#f85606]">
          Continue shopping →
        </Link>
      </div>
    );
  }

  const inputClassName =
    "w-full rounded border px-3 py-2 outline-none focus:border-[#f85606]";

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <form onSubmit={handleSubmit} className="space-y-4 rounded bg-white p-5 shadow-sm md:col-span-2">
        <h1 className="text-2xl font-bold">Checkout</h1>
        {errorMessage && (
          <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>
        )}
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Full name *</span>
          <input
            required
            value={formData.customerName}
            onChange={(event) =>
              setFormData((previous) => ({ ...previous, customerName: event.target.value }))
            }
            placeholder="e.g. Nirob Bhuiyan"
            className={inputClassName}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Mobile number *</span>
          <input
            required
            inputMode="tel"
            value={formData.phone}
            onChange={(event) =>
              setFormData((previous) => ({ ...previous, phone: event.target.value }))
            }
            placeholder="01XXXXXXXXX"
            className={inputClassName}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Delivery address *</span>
          <textarea
            required
            rows={3}
            value={formData.address}
            onChange={(event) =>
              setFormData((previous) => ({ ...previous, address: event.target.value }))
            }
            placeholder="House, road, area, district — e.g. Cumilla Sadar, Cumilla"
            className={inputClassName}
          />
        </label>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Payment method</legend>
          <div className="flex gap-3">
            <label className="flex flex-1 cursor-pointer items-center gap-2 rounded border p-3 has-checked:border-[#f85606] has-checked:bg-orange-50">
              <input
                type="radio"
                name="paymentMethod"
                checked={formData.paymentMethod === "COD"}
                onChange={() =>
                  setFormData((previous) => ({ ...previous, paymentMethod: "COD" }))
                }
              />
              💵 Cash on Delivery
            </label>
            <label className="flex flex-1 cursor-pointer items-center gap-2 rounded border p-3 has-checked:border-[#f85606] has-checked:bg-orange-50">
              <input
                type="radio"
                name="paymentMethod"
                checked={formData.paymentMethod === "BKASH"}
                onChange={() =>
                  setFormData((previous) => ({ ...previous, paymentMethod: "BKASH" }))
                }
              />
              📱 bKash
            </label>
          </div>
          {formData.paymentMethod === "BKASH" && (
            <p className="mt-2 text-sm text-gray-600">
              After placing the order, send the total to our bKash merchant number
              and keep the transaction ID — we will confirm by phone.
            </p>
          )}
        </fieldset>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded bg-[#f85606] py-3 font-bold text-white disabled:opacity-50"
        >
          {isSubmitting ? "Placing order…" : "Place Order"}
        </button>
      </form>

      <aside className="h-fit rounded bg-white p-4 shadow-sm">
        <h2 className="text-lg font-bold">Order Summary</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {items.map((item) => (
            <li key={item.productId} className="flex justify-between gap-2">
              <span className="line-clamp-1">
                {item.name} × {item.quantity}
              </span>
              <span className="shrink-0">{formatBDT(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-2 border-t pt-3 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatBDT(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>{deliveryCharge === 0 ? "FREE" : formatBDT(deliveryCharge)}</dd>
          </div>
          <div className="flex justify-between text-base font-bold">
            <dt>Total</dt>
            <dd className="text-[#f85606]">{formatBDT(subtotal + deliveryCharge)}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
