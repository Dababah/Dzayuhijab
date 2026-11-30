import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartDrawer";

export const metadata: Metadata = {
  title: "Dzayu Hijab — Self-Designed Patterned Hijab",
  description:
    "Hijab bermotif rancangan sendiri, dibuat dalam jumlah terbatas untuk menemani cerita harian Kakak.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
