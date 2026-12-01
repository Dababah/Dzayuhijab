"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import type { Product } from "@/lib/data";
import { useCart } from "@/components/CartDrawer";
import { useLanguage } from "@/components/LanguageProvider";
import { formatPrice } from "@/lib/currency";

export function ProductShell({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { t } = useLanguage();
  const [qty, setQty] = useState(1);
  return (
    <div className="pdp section-shell">
      <div className="pdp__gallery">
        <img src="/assets/seruni-hijab.png" alt={product.name} />
        <div>
          <img src="/assets/seruni-hijab.png" alt="Detail motif" />
          <img src="/assets/seruni-hijab.png" alt="Detail bahan" />
        </div>
      </div>
      <div className="pdp__info">
        <p className="eyebrow">{t.bundleEyebrow}</p>
        <h1>{product.name}</h1>
        <p className="price">{formatPrice(product.price)}</p>
        <p className="lead">
          Pertemuan lembut warna senja dan garis botanical yang tenang. Dibuat dari voal premium
          yang ringan, tidak licin, dan mudah dibentuk.
        </p>
        <div className="stock-note">
          <Icon name="alert" />
          <div>
            <strong>{product.stock}</strong>
            <span>Stok akan direservasi selama 6 jam setelah checkout.</span>
          </div>
        </div>
        <fieldset>
          <legend>{t.filterAll}</legend>
          <button className="motif active">
            <img src="/assets/seruni-hijab.png" alt="" />
            Seruni Senja
          </button>
          <button className="motif">
            <img src="/assets/seruni-hijab.png" alt="" />
            Arunika
          </button>
        </fieldset>
        <div className="buy-row">
          <div className="stepper">
            <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <span>{qty}</span>
            <button onClick={() => setQty(qty + 1)}>+</button>
          </div>
          <button className="button button--primary" onClick={addToCart}>
            {t.add} <Icon name="bag" />
          </button>
        </div>
        <ul className="details">
          <li>
            <Icon name="check" />
            Ukuran 115 × 115 cm
          </li>
          <li>
            <Icon name="check" />
            Jahitan tepi rapi
          </li>
          <li>
            <Icon name="check" />
            Kemasan siap hadiah
          </li>
        </ul>
      </div>
    </div>
  );
}
