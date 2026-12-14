import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Daraz Clone — Online Shopping in Bangladesh",
  description:
    "Daraz-style e-commerce demo: electronics, fashion, groceries with Cash on Delivery and bKash, prices in BDT.",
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
          <footer className="mt-10 bg-[#172337] py-8 text-center text-sm text-gray-300">
            <p className="font-semibold text-white">daraz.clone</p>
            <p className="mt-1">
              Demo store built with ECC workflows · Cash on Delivery · bKash · সারাদেশে ডেলিভারি
            </p>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
