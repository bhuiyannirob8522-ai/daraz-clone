import { prisma } from "../db";
import type { z } from "zod";
import type { checkoutSchema } from "../validation";

type CheckoutInput = z.infer<typeof checkoutSchema>;

export class CheckoutError extends Error {}

// Creates an order. Prices and totals are ALWAYS recomputed from the
// database — client-sent prices are never trusted (ECC security-review).
// Stock is decremented in the same transaction as the order insert.
export async function createOrder(input: CheckoutInput, userId: string | null) {
  const productIds = input.items.map((item) => item.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });
  const productById = new Map(products.map((product) => [product.id, product]));

  let total = 0;
  for (const item of input.items) {
    const product = productById.get(item.productId);
    if (!product) throw new CheckoutError("One of the products no longer exists.");
    if (product.stock < item.quantity) {
      throw new CheckoutError(`"${product.name}" has only ${product.stock} left in stock.`);
    }
    total += product.price * item.quantity;
  }
  const deliveryCharge = total >= 1000 ? 0 : 60;
  total += deliveryCharge;

  return prisma.$transaction(async (tx) => {
    for (const item of input.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: { decrement: item.quantity },
          soldCount: { increment: item.quantity },
        },
      });
    }
    return tx.order.create({
      data: {
        userId,
        customerName: input.customerName,
        phone: input.phone,
        address: input.address,
        paymentMethod: input.paymentMethod,
        total,
        items: {
          create: input.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: productById.get(item.productId)!.price,
          })),
        },
      },
      include: { items: { include: { product: true } } },
    });
  });
}
