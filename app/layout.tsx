import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { CATEGORIES } from "@/lib/api";

export const metadata: Metadata = {
  title: "MOUNT — Online Shopping in Bangladesh",
  description:
    "MOUNT: electronics, fashion, groceries and more with Cash on Delivery, prices in BDT, delivery all over Bangladesh.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Header />
          <main className="mx-auto min-h-[70vh] max-w-6xl px-3 py-4 sm:px-4">
            {children}
          </main>
          <footer className="mt-10 bg-[#172337] text-sm text-gray-300">
            <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
              <div>
                <p className="text-2xl font-extrabold tracking-tight text-white">
                  🏔️ MOUNT<span className="text-[#f85606]">.</span>
                </p>
                <p className="mt-2 text-gray-400">
                  সারাদেশে সেরা অফার, ঘরে বসেই! Cash on Delivery — পণ্য হাতে
                  পেয়ে টাকা দিন।
                </p>
                <p className="mt-3 text-gray-400">
                  🚚 সারাদেশে ডেলিভারি · 💵 Cash on Delivery · ↩️ সহজ রিটার্ন
                </p>
              </div>
              <nav aria-label="Categories">
                <p className="font-bold text-white">Categories</p>
                <ul className="mt-3 space-y-2">
                  {CATEGORIES.map((category) => (
                    <li key={category}>
                      <Link
                        href={`/search?category=${encodeURIComponent(category)}`}
                        className="hover:text-white"
                      >
                        {category}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <nav aria-label="Help">
                <p className="font-bold text-white">Help &amp; Account</p>
                <ul className="mt-3 space-y-2">
                  <li>
                    <Link href="/account" className="hover:text-white">
                      My Account &amp; Orders
                    </Link>
                  </li>
                  <li>
                    <Link href="/cart" className="hover:text-white">
                      My Cart
                    </Link>
                  </li>
                  <li>
                    <Link href="/checkout" className="hover:text-white">
                      Checkout (Cash on Delivery)
                    </Link>
                  </li>
                  <li>
                    <Link href="/login" className="hover:text-white">
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link href="/signup" className="hover:text-white">
                      Sign Up
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>
            <div className="border-t border-white/10 py-4 text-center text-xs text-gray-500">
              © {new Date().getFullYear()} MOUNT — Online Shopping in
              Bangladesh · Built with ECC workflows
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
