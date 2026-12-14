import { NextResponse } from "next/server";

// Consistent API responses per ECC skills/api-design:
// success -> { data }, failure -> { error: { code, message } } with a
// semantic HTTP status code. Never leak internal error details.
export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ data }, { status });
}

export function fail(code: string, message: string, status: number): NextResponse {
  return NextResponse.json({ error: { code, message } }, { status });
}

export const badRequest = (message: string) => fail("bad_request", message, 400);
export const unauthorized = () => fail("unauthorized", "Please log in first.", 401);
export const forbidden = () => fail("forbidden", "Admin access required.", 403);
export const notFound = (what = "Resource") => fail("not_found", `${what} not found.`, 404);
export const conflict = (message: string) => fail("conflict", message, 409);

export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString("en-IN")}`;
}

export const CATEGORIES = [
  "Electronics",
  "Fashion",
  "Home & Kitchen",
  "Groceries",
  "Sports",
  "Beauty",
] as const;
