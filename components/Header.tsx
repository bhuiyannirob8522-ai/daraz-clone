"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { CATEGORIES } from "@/lib/api";

interface MeUser {
  name: string;
  role: string;
}

export function Header() {
  const { itemCount } = useCart();
  const [user, setUser] = useState<MeUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((body) => setUser(body.data?.user ?? null))
      .catch(() => setUser(null));
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <header className="sticky top-0 z-40 shadow">
      <div className="bg-[#f85606] text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-3 sm:gap-6 sm:px-4">
          <Link href="/" className="shrink-0 text-2xl font-extrabold italic tracking-tight">
            daraz<span className="text-yellow-300">.</span>
            <span className="ml-1 hidden align-middle text-[10px] font-semibold not-italic sm:inline">
              CLONE
            </span>
          </Link>
          <form action="/search" className="flex flex-1 overflow-hidden rounded bg-white">
            <input
              name="q"
              type="search"
              placeholder="Search in Daraz Clone"
              className="w-full px-3 py-2 text-sm text-gray-800 outline-none"
              aria-label="Search products"
            />
            <button
              type="submit"
              className="bg-[#ffe1d2] px-4 text-[#f85606]"
              aria-label="Search"
            >
              🔍
            </button>
          </form>
          <Link href="/cart" className="relative shrink-0 text-2xl" aria-label="Cart">
            🛒
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-2 rounded-full bg-white px-1.5 text-xs font-bold text-[#f85606]">
                {itemCount}
              </span>
            )}
          </Link>
          {user ? (
            <div className="hidden items-center gap-3 text-sm sm:flex">
              <Link href="/account" className="font-semibold">
                {user.name}
              </Link>
              {user.role === "ADMIN" && (
                <Link href="/admin" className="rounded bg-white/20 px-2 py-1 font-semibold">
                  Admin
                </Link>
              )}
              <button type="button" onClick={handleLogout} className="underline">
                Logout
              </button>
            </div>
          ) : (
            <div className="hidden shrink-0 gap-3 text-sm font-semibold sm:flex">
              <Link href="/login">Login</Link>
              <Link href="/signup">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
      <nav className="bg-white">
        <div className="mx-auto flex max-w-6xl gap-4 overflow-x-auto px-3 py-2 text-sm text-gray-700 sm:px-4">
          <Link href="/" className="whitespace-nowrap font-semibold text-[#f85606]">
            All
          </Link>
          {CATEGORIES.map((category) => (
            <Link
              key={category}
              href={`/search?category=${encodeURIComponent(category)}`}
              className="whitespace-nowrap hover:text-[#f85606]"
            >
              {category}
            </Link>
          ))}
          <span className="ml-auto hidden whitespace-nowrap text-gray-500 md:inline">
            Cash on Delivery · bKash · সারাদেশে ডেলিভারি
          </span>
        </div>
      </nav>
    </header>
  );
}
