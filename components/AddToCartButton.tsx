"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart, type CartItem } from "./CartProvider";

export function AddToCartButton({
  product,
  disabled,
}: {
  product: Omit<CartItem, "quantity">;
  disabled?: boolean;
}) {
  const { addItem } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  function handleBuyNow() {
    addItem(product, quantity);
    router.push("/checkout");
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded border">
        <button
          type="button"
          className="px-3 py-2 text-lg"
          onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="w-10 text-center font-semibold">{quantity}</span>
        <button
          type="button"
          className="px-3 py-2 text-lg"
          onClick={() => setQuantity((value) => Math.min(20, value + 1))}
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={handleBuyNow}
        className="rounded bg-[#2abbe8] px-6 py-2.5 font-semibold text-white disabled:opacity-50"
      >
        Buy Now
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={handleAdd}
        className="rounded bg-[#f85606] px-6 py-2.5 font-semibold text-white disabled:opacity-50"
      >
        {added ? "✓ Added!" : "Add to Cart"}
      </button>
    </div>
  );
}
