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
        <p className="eyebrow">{t.catalog}</p>
        <h1>{t.featured}</h1>
        <p>{t.featuredSub}</p>
      </div>
      <div className="catalog-toolbar">
        <button>{t.filterAll}</button>
        <button>{t.filterBotanical}</button>
        <button>{t.filterGeometric}</button>
        <label>
          {t.sortLabel}
          <select>
            <option>{t.sortNewest}</option>
            <option>{t.sortPriceLow}</option>
            <option>{t.sortStockLow}</option>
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
