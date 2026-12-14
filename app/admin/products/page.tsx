import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatBDT } from "@/lib/api";
import { ProductForm } from "@/components/ProductForm";
import { DeleteProductButton } from "@/components/AdminActions";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const { edit } = await searchParams;
  const [products, editingProduct] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
    edit ? prisma.product.findUnique({ where: { id: edit } }) : Promise.resolve(null),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Products ({products.length})</h1>
      <ProductForm
        key={editingProduct?.id ?? "new"}
        initialProduct={
          editingProduct
            ? {
                id: editingProduct.id,
                name: editingProduct.name,
                description: editingProduct.description,
                price: editingProduct.price,
                comparePrice: editingProduct.comparePrice,
                imageUrl: editingProduct.imageUrl,
                category: editingProduct.category,
                stock: editingProduct.stock,
                isFlashSale: editingProduct.isFlashSale,
              }
            : undefined
        }
      />
      <section className="overflow-x-auto rounded bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Sold</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {products.map((product) => (
              <tr key={product.id}>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <Image
                      src={product.imageUrl}
                      alt=""
                      width={40}
                      height={40}
                      className="rounded object-cover"
                    />
                    <span className="font-semibold">
                      {product.name}
                      {product.isFlashSale && <span title="Flash sale"> ⚡</span>}
                    </span>
                  </div>
                </td>
                <td className="p-3">{product.category}</td>
                <td className="p-3 font-semibold">{formatBDT(product.price)}</td>
                <td className={`p-3 ${product.stock < 10 ? "font-bold text-red-600" : ""}`}>
                  {product.stock}
                </td>
                <td className="p-3">{product.soldCount}</td>
                <td className="space-x-3 whitespace-nowrap p-3">
                  <Link
                    href={`/admin/products?edit=${product.id}`}
                    className="font-semibold text-[#f85606] underline"
                  >
                    Edit
                  </Link>
                  <DeleteProductButton productId={product.id} productName={product.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
