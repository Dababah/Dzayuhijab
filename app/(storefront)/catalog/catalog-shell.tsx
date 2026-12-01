"use client";

import { useMemo, useState } from "react";
import { products } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { useCart } from "@/components/CartDrawer";
import { useLanguage } from "@/components/LanguageProvider";

export function CatalogShell() {
  const { addToCart } = useCart();
  const { t } = useLanguage();
  const [filter, setFilter] = useState<"all" | "botanical" | "floral">("all");
  const [sort, setSort] = useState<"newest" | "price" | "stock">("newest");
  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      if (filter === "all") return true;
      return product.note.toLowerCase().includes(filter);
    });

    return filtered.sort((a, b) => {
      if (sort === "price") return a.price - b.price;
      if (sort === "stock") {
        const stockCount = (value: string) => Number(value.match(/\d+/)?.[0] ?? 0);
        return stockCount(a.stock) - stockCount(b.stock);
      }
      return 0;
    });
  }, [filter, sort]);

  return (
    <div className="page section-shell">
      <div className="page-heading">
        <p className="eyebrow">{t.catalog}</p>
        <h1>{t.featured}</h1>
        <p>{t.featuredSub}</p>
      </div>
      <div className="catalog-toolbar">
        <button className={filter === "all" ? "active" : ""} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>{t.filterAll}</button>
        <button className={filter === "botanical" ? "active" : ""} aria-pressed={filter === "botanical"} onClick={() => setFilter("botanical")}>{t.filterBotanical}</button>
        <button className={filter === "floral" ? "active" : ""} aria-pressed={filter === "floral"} onClick={() => setFilter("floral")}>{t.filterFloral}</button>
        <label>
          {t.sortLabel}
          <select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
            <option value="newest">{t.sortNewest}</option>
            <option value="price">{t.sortPriceLow}</option>
            <option value="stock">{t.sortStockLow}</option>
          </select>
        </label>
      </div>
      <div className="product-grid catalog-grid">
        {visibleProducts.map((p, i) => (
          <ProductCard
            key={p.name}
            product={p}
            index={i % 3}
            onAdd={addToCart}
            labels={t}
          />
        ))}
      </div>
      {visibleProducts.length === 0 && <p className="catalog-empty">{t.emptyCatalog}</p>}
    </div>
  );
}
