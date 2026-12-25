import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartDrawer";
import { LanguageProvider } from "@/components/LanguageProvider";

const siteDescription =
  "Hijab bermotif rancangan sendiri dari Dzayu Hijab. Temukan motif pilihan dengan sentuhan lembut dan nyaman untuk menemani cerita harian.";

export const metadata: Metadata = {
  applicationName: "Dzayu Hijab",
  title: {
    default: "Dzayu Hijab — Self-Designed Patterned Hijab",
    template: "%s | Dzayu Hijab",
  },
  description: siteDescription,
  keywords: [
    "Dzayu Hijab",
    "hijab motif",
    "self-designed patterned hijab",
    "hijab motif eksklusif",
    "hijab Indonesia",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Dzayu Hijab",
    title: "Dzayu Hijab — Self-Designed Patterned Hijab",
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: "Dzayu Hijab — Self-Designed Patterned Hijab",
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        <LanguageProvider>
          <CartProvider>{children}</CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
