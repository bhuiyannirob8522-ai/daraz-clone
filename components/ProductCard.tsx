import Image from "next/image";
import Link from "next/link";
import { formatBDT } from "@/lib/api";

export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  price: number;
  comparePrice: number | null;
  imageUrl: string;
  rating: number;
  soldCount: number;
  stock: number;
}

// Composition over inheritance (ECC frontend-patterns): one reusable card
// used by home, search and related-products grids.
export function ProductCard({ product }: { product: ProductCardData }) {
  const discountPercent = product.comparePrice
    ? Math.round((1 - product.price / product.comparePrice) * 100)
    : 0;
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative aspect-square">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, 20vw"
          className="object-cover transition group-hover:scale-105"
        />
        {discountPercent > 0 && (
          <span className="absolute left-0 top-2 rounded-r bg-[#f85606] px-2 py-0.5 text-xs font-bold text-white">
            -{discountPercent}%
          </span>
        )}
        {product.stock === 0 && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/50 font-bold text-white">
            Out of Stock
          </span>
        )}
      </div>
      <div className="p-2">
        <p className="line-clamp-2 min-h-10 text-sm text-gray-800">{product.name}</p>
        <p className="mt-1 text-lg font-bold text-[#f85606]">{formatBDT(product.price)}</p>
        {product.comparePrice && (
          <p className="text-xs text-gray-400 line-through">
            {formatBDT(product.comparePrice)}
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          ⭐ {product.rating.toFixed(1)} · {product.soldCount.toLocaleString()} sold
        </p>
        <p className="mt-1.5 inline-block rounded bg-green-50 px-1.5 py-0.5 text-[11px] font-semibold text-green-700">
          💵 Cash on Delivery
        </p>
      </div>
    </Link>
  );
}
