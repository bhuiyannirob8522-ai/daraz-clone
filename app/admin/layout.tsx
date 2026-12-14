import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/auth";

// Separate admin panel. The guard runs on the SERVER for every /admin page:
// no session or non-admin role -> bounced to login. API routes re-check too
// (ECC security-review: authorization before sensitive operations).
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  if (!admin) redirect("/login?next=/admin");

  const navItems = [
    { href: "/admin", label: "📊 Dashboard" },
    { href: "/admin/products", label: "📦 Products" },
    { href: "/admin/orders", label: "🧾 Orders" },
    { href: "/admin/users", label: "👥 Users" },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-[200px_1fr]">
      <aside className="h-fit rounded bg-[#172337] p-4 text-white">
        <p className="font-extrabold">
          🏔️ MOUNT<span className="text-[#f85606]">.</span> admin
        </p>
        <p className="mb-4 text-xs text-gray-400">{admin.email}</p>
        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded px-3 py-2 text-sm font-semibold hover:bg-white/10"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/"
            className="whitespace-nowrap rounded px-3 py-2 text-sm text-gray-300 hover:bg-white/10"
          >
            ← View Store
          </Link>
        </nav>
      </aside>
      <section>{children}</section>
    </div>
  );
}
