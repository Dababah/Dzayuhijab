"use client";

import { products } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { useCart } from "@/components/CartDrawer";
import { useLanguage } from "@/components/LanguageProvider";

export function CatalogShell() {
  const { addToCart } = useCart();
  const { t } = useLanguage();
  return (
    <div className="page section-shell">
      <div className="page-heading">
        <p className="eyebrow">Koleksi Dzayu</p>
        <h1>Temukan motif yang terasa seperti Kakak.</h1>
        <p>Setiap motif hadir dalam jumlah terbatas untuk menjaga keistimewaannya.</p>
      </div>
      <div className="catalog-toolbar">
        <button>Semua motif</button>
        <button>Botanical</button>
        <button>Geometris</button>
        <label>
          Urutkan{" "}
          <select>
            <option>Terbaru</option>
            <option>Harga terendah</option>
            <option>Stok tersedikit</option>
          </select>
        </label>
      </div>
      <div className="product-grid catalog-grid">
        {[...products, ...products].map((p, i) => (
          <ProductCard
            key={i}
            product={{ ...p, name: i > 2 ? p.name + " II" : p.name }}
            index={i % 3}
            onAdd={addToCart}
            labels={t}
          />
        ))}
      </div>
    </div>
  );
}
