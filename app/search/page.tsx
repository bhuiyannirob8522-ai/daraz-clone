import { listProducts } from "@/lib/services/products";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;
  const products = await listProducts({ search: q, category });
  const heading = category ?? (q ? `Results for "${q}"` : "All Products");

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">{heading}</h1>
      <p className="mb-4 text-sm text-gray-500">{products.length} products found</p>
      {products.length === 0 ? (
        <div className="rounded bg-white p-10 text-center text-gray-500 shadow-sm">
          <p className="text-4xl">🔍</p>
          <p className="mt-2">No products found. Try another keyword.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
