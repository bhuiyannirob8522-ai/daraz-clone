import { listProducts } from "@/lib/services/products";
import { ok } from "@/lib/api";

// GET /api/products?category=Electronics&search=tv&flashSale=1
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const products = await listProducts({
    category: searchParams.get("category") ?? undefined,
    search: searchParams.get("search") ?? undefined,
    flashSaleOnly: searchParams.get("flashSale") === "1",
  });
  return ok(products);
}
