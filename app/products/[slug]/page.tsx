import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/services/products";
import { ProductCard } from "@/components/ProductCard";
import { AddToCartButton } from "@/components/AddToCartButton";
import { formatBDT } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const relatedProducts = await getRelatedProducts(product.category, product.slug);
  const discountPercent = product.comparePrice
    ? Math.round((1 - product.price / product.comparePrice) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <p className="text-sm text-gray-500">
        <Link href="/" className="hover:text-[#f85606]">Home</Link> {" / "}
        <Link
          href={`/search?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[#f85606]"
        >
          {product.category}
        </Link>{" "}
        / {product.name}
      </p>

      <section className="grid gap-6 rounded bg-white p-4 shadow-sm md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            priority
          />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <p className="mt-1 text-sm text-gray-500">
            ⭐ {product.rating.toFixed(1)} · {product.soldCount.toLocaleString()} sold ·{" "}
            {product.stock > 0 ? (
              <span className="text-green-600">{product.stock} in stock</span>
            ) : (
              <span className="text-red-600">Out of stock</span>
            )}
          </p>
          <p className="mt-4 text-3xl font-extrabold text-[#f85606]">
            {formatBDT(product.price)}
          </p>
          {product.comparePrice && (
            <p className="text-gray-400">
              <span className="line-through">{formatBDT(product.comparePrice)}</span>{" "}
              <span className="font-semibold text-[#f85606]">-{discountPercent}%</span>
            </p>
          )}
          <p className="mt-4 leading-relaxed text-gray-700">{product.description}</p>
          <ul className="mt-4 space-y-1 text-sm text-gray-600">
            <li>🚚 Delivery: 2–5 days, all over Bangladesh (free over ৳1,000)</li>
            <li>💵 Cash on Delivery available</li>
            <li>💵 Cash on Delivery — পণ্য হাতে পেয়ে টাকা দিন</li>
            <li>↩️ 7-day easy return</li>
          </ul>
          <div className="mt-6">
            <AddToCartButton
              disabled={product.stock === 0}
              product={{
                productId: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                imageUrl: product.imageUrl,
              }}
            />
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Related Products</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {relatedProducts.map((relatedProduct) => (
              <ProductCard key={relatedProduct.id} product={relatedProduct} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
