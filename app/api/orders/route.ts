import { getSessionUser } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validation";
import { createOrder, CheckoutError } from "@/lib/services/orders";
import { ok, badRequest } from "@/lib/api";

// POST /api/orders — checkout. Works for guests; attaches the user when
// logged in. Totals are recomputed server-side (see services/orders.ts).
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return badRequest(parsed.error.issues[0]?.message ?? "Invalid checkout details.");
  }

  const user = await getSessionUser();
  try {
    const order = await createOrder(parsed.data, user?.id ?? null);
    return ok(
      { id: order.id, total: order.total, status: order.status },
      201,
    );
  } catch (error) {
    if (error instanceof CheckoutError) return badRequest(error.message);
    console.error("Checkout failed:", error);
    return badRequest("Could not place the order. Please try again.");
  }
}
