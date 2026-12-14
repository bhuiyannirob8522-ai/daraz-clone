"use client";

import { useRef, useState, type FormEvent } from "react";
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
  imageUrl: "",
  category: CATEGORIES[0],
  stock: 10,
  isFlashSale: false,
};

// Add/edit product form. Server re-validates with zod (security-review);
// this form only handles UX. Native browser validation is OFF (noValidate)
// because it silently blocked submits with no visible reason — instead we
// validate here and always show a clear Bengali message.
export function ProductForm({ initialProduct }: { initialProduct?: ProductFormValues }) {
  const [formData, setFormData] = useState<ProductFormValues>(
    initialProduct ?? EMPTY_PRODUCT,
  );
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const messageRef = useRef<HTMLParagraphElement>(null);
  const isEditing = Boolean(initialProduct?.id);

  function showError(text: string) {
    setMessage(text);
    // Make sure the admin actually sees the error, even on a phone.
    requestAnimationFrame(() =>
      messageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage("");

    // Friendly checks first — only name and price are truly required.
    if (formData.name.trim().length < 2) {
      showError("⚠️ প্রোডাক্টের নাম দিন। / Please enter the product name.");
      return;
    }
    if (!formData.price || formData.price < 1) {
      showError("⚠️ দাম দিন (কমপক্ষে ৳1)। / Please enter the price.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(
        isEditing ? `/api/admin/products?id=${initialProduct!.id}` : "/api/admin/products",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...formData,
            price: Math.round(formData.price),
            comparePrice: formData.comparePrice
              ? Math.round(formData.comparePrice)
              : null,
            stock: Math.max(0, Math.round(formData.stock || 0)),
          }),
        },
      );
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        showError(
          `⚠️ ${body?.error?.message ?? "প্রোডাক্ট সেভ হয়নি, আবার চেষ্টা করুন। / Could not save the product."}`,
        );
        return;
      }
      window.location.href = `/admin/products?${isEditing ? "updated" : "added"}=1`;
    } catch {
      showError("⚠️ নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন। / Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClassName =
    "w-full rounded border px-3 py-2 outline-none focus:border-[#f85606]";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-3 rounded bg-white p-5 shadow-sm"
    >
      <h2 className="text-lg font-bold">
        {isEditing ? "Edit Product / প্রোডাক্ট বদলান" : "Add New Product / নতুন প্রোডাক্ট যোগ করুন"}
      </h2>
      <p className="text-sm text-gray-500">
        শুধু নাম আর দাম দিলেই হবে, বাকিগুলো পরে দিলেও চলবে।
      </p>
      {message && (
        <p
          ref={messageRef}
          role="alert"
          className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"
        >
          {message}
        </p>
      )}
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Product name / নাম *</span>
        <input
          value={formData.name}
          onChange={(event) =>
            setFormData((previous) => ({ ...previous, name: event.target.value }))
          }
          className={inputClassName}
          placeholder="e.g. Walton 32 inch Smart TV"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">
          Description / বিবরণ (optional)
        </span>
        <textarea
          rows={2}
          value={formData.description}
          onChange={(event) =>
            setFormData((previous) => ({ ...previous, description: event.target.value }))
          }
          className={inputClassName}
          placeholder="প্রোডাক্ট সম্পর্কে কিছু লিখুন (না লিখলেও চলবে)"
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Price (৳) / দাম *</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            value={formData.price || ""}
            onChange={(event) =>
              setFormData((previous) => ({ ...previous, price: Number(event.target.value) }))
            }
            className={inputClassName}
            placeholder="যেমন 1500"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">
            Compare price (৳) / আগের দাম
          </span>
          <input
            type="number"
            inputMode="numeric"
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
          <span className="mb-1 block text-sm font-semibold">Category / ক্যাটাগরি</span>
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
          <span className="mb-1 block text-sm font-semibold">Stock / মজুদ</span>
          <input
            type="number"
            inputMode="numeric"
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
        <span className="mb-1 block text-sm font-semibold">
          Image link / ছবির লিংক (optional)
        </span>
        <input
          type="text"
          inputMode="url"
          value={formData.imageUrl}
          onChange={(event) =>
            setFormData((previous) => ({ ...previous, imageUrl: event.target.value }))
          }
          className={inputClassName}
          placeholder="খালি রাখলে ডিফল্ট ছবি বসবে"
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
        className="w-full rounded bg-[#f85606] px-6 py-3 text-base font-bold text-white disabled:opacity-50 sm:w-auto"
      >
        {isSubmitting
          ? "Saving… / সেভ হচ্ছে…"
          : isEditing
            ? "Save Changes / সেভ করুন"
            : "➕ Add Product / প্রোডাক্ট যোগ করুন"}
      </button>
    </form>
  );
}
