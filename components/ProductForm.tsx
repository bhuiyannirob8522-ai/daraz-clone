"use client";

import { useState, type FormEvent } from "react";
import { CATEGORIES } from "@/lib/api";

export interface ProductFormValues {
  id?: string;
  name: string;
  description: string;
  price: number;
  comparePrice: number | null;
  imageUrl: string;
  category: string;
  stock: number;
  isFlashSale: boolean;
}

const EMPTY_PRODUCT: ProductFormValues = {
  name: "",
  description: "",
  price: 0,
  comparePrice: null,
  imageUrl: "https://picsum.photos/seed/new-product/600/600",
  category: CATEGORIES[0],
  stock: 10,
  isFlashSale: false,
};

// Add/edit product form. Server re-validates with zod (security-review);
// this form only handles UX.
export function ProductForm({ initialProduct }: { initialProduct?: ProductFormValues }) {
  const [formData, setFormData] = useState<ProductFormValues>(
    initialProduct ?? EMPTY_PRODUCT,
  );
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = Boolean(initialProduct?.id);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);
    try {
      const response = await fetch(
        isEditing ? `/api/admin/products?id=${initialProduct!.id}` : "/api/admin/products",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        },
      );
      const body = await response.json();
      if (!response.ok) {
        setMessage(body.error?.message ?? "Could not save the product.");
        return;
      }
      window.location.href = "/admin/products";
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClassName =
    "w-full rounded border px-3 py-2 outline-none focus:border-[#f85606]";

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold">{isEditing ? "Edit Product" : "Add New Product"}</h2>
      {message && <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{message}</p>}
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Product name *</span>
        <input
          required
          value={formData.name}
          onChange={(event) =>
            setFormData((previous) => ({ ...previous, name: event.target.value }))
          }
          className={inputClassName}
          placeholder="e.g. Walton 32 inch Smart TV"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Description *</span>
        <textarea
          required
          rows={2}
          value={formData.description}
          onChange={(event) =>
            setFormData((previous) => ({ ...previous, description: event.target.value }))
          }
          className={inputClassName}
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Price (৳) *</span>
          <input
            required
            type="number"
            min={1}
            value={formData.price || ""}
            onChange={(event) =>
              setFormData((previous) => ({ ...previous, price: Number(event.target.value) }))
            }
            className={inputClassName}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Compare price (৳)</span>
          <input
            type="number"
            min={1}
            value={formData.comparePrice ?? ""}
            onChange={(event) =>
              setFormData((previous) => ({
                ...previous,
                comparePrice: event.target.value ? Number(event.target.value) : null,
              }))
            }
            className={inputClassName}
            placeholder="Optional"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Category *</span>
          <select
            value={formData.category}
            onChange={(event) =>
              setFormData((previous) => ({ ...previous, category: event.target.value }))
            }
            className={inputClassName}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Stock *</span>
          <input
            required
            type="number"
            min={0}
            value={formData.stock}
            onChange={(event) =>
              setFormData((previous) => ({ ...previous, stock: Number(event.target.value) }))
            }
            className={inputClassName}
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Image URL *</span>
        <input
          required
          type="url"
          value={formData.imageUrl}
          onChange={(event) =>
            setFormData((previous) => ({ ...previous, imageUrl: event.target.value }))
          }
          className={inputClassName}
        />
      </label>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input
          type="checkbox"
          checked={formData.isFlashSale}
          onChange={(event) =>
            setFormData((previous) => ({ ...previous, isFlashSale: event.target.checked }))
          }
        />
        ⚡ Flash Sale product
      </label>
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded bg-[#f85606] px-6 py-2.5 font-bold text-white disabled:opacity-50"
      >
        {isSubmitting ? "Saving…" : isEditing ? "Save Changes" : "Add Product"}
      </button>
    </form>
  );
}
