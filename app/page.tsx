import Link from "next/link";
import { listProducts } from "@/lib/services/products";
import { ProductCard } from "@/components/ProductCard";
import { FlashCountdown } from "@/components/FlashCountdown";
import { CATEGORIES } from "@/lib/api";

export const dynamic = "force-dynamic";

// Home page: Server Component fetching straight from the service layer
// (ECC frontend-patterns — data on the server, interactivity in leaves).
export default async function HomePage() {
  const [flashSaleProducts, allProducts] = await Promise.all([
    listProducts({ flashSaleOnly: true, limit: 10 }),
    listProducts({ limit: 20 }),
  ]);

  return (
    <div className="space-y-6">
      {/* Hero banner */}
      <section className="overflow-hidden rounded bg-gradient-to-r from-[#f85606] to-[#ff8a3d] p-6 text-white sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-wide">11.11 Big Sale</p>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">
          সারাদেশে সেরা অফার, ঘরে বসেই!
        </h1>
        <p className="mt-2 max-w-xl text-white/90">
          Electronics, fashion, groceries and more — Cash on Delivery and bKash,
          delivery all over Bangladesh.
        </p>
        <Link
          href="/search"
          className="mt-4 inline-block rounded bg-white px-5 py-2 font-bold text-[#f85606]"
        >
          Shop Now
        </Link>
      </section>

      {/* Category tiles */}
      <section className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {CATEGORIES.map((category) => (
          <Link
            key={category}
            href={`/search?category=${encodeURIComponent(category)}`}
            className="rounded bg-white p-4 text-center text-sm font-semibold shadow-sm hover:text-[#f85606]"
          >
            {category}
          </Link>
        ))}
      </section>

      {/* Flash sale */}
      <section className="rounded bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-bold text-[#f85606]">⚡ Flash Sale</h2>
          <span className="text-sm text-gray-500">On Sale Now</span>
          <FlashCountdown />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
          {flashSaleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Just for you */}
      <section>
        <h2 className="mb-3 text-xl font-bold">Just For You</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
          {allProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
