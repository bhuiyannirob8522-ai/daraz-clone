"use client";

import { useState } from "react";

export function DeleteProductButton({ productId, productName }: { productId: string; productName: string }) {
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    if (!window.confirm(`Delete "${productName}"? This cannot be undone.`)) return;
    setIsDeleting(true);
    const response = await fetch(`/api/admin/products?id=${productId}`, { method: "DELETE" });
    if (response.ok) {
      window.location.reload();
    } else {
      const body = await response.json().catch(() => null);
      window.alert(body?.error?.message ?? "Could not delete the product.");
      setIsDeleting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      className="text-sm font-semibold text-red-600 underline disabled:opacity-50"
    >
      {isDeleting ? "Deleting…" : "Delete"}
    </button>
  );
}

const ORDER_STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

export function OrderStatusSelect({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const [status, setStatus] = useState(currentStatus);
  const [isSaving, setIsSaving] = useState(false);

  async function handleChange(nextStatus: string) {
    setStatus(nextStatus);
    setIsSaving(true);
    const response = await fetch(`/api/admin/orders?id=${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!response.ok) {
      window.alert("Could not update the order status.");
      setStatus(currentStatus);
    }
    setIsSaving(false);
  }

  return (
    <select
      value={status}
      disabled={isSaving}
      onChange={(event) => handleChange(event.target.value)}
      className="rounded border px-2 py-1 text-sm font-semibold"
      aria-label="Order status"
    >
      {ORDER_STATUSES.map((orderStatus) => (
        <option key={orderStatus} value={orderStatus}>
          {orderStatus}
        </option>
      ))}
    </select>
  );
}
