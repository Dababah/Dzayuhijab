"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { products, unitPriceForQuantity, type Product } from "@/lib/data";
import { useCart } from "@/components/CartDrawer";
import { useLanguage } from "@/components/LanguageProvider";
import { formatPrice } from "@/lib/currency";

export function ProductShell({ product }: { product: Product }) {
  const { addToCart, cartCount } = useCart();
  const { t } = useLanguage();
  const [qty, setQty] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(product);
  const selectionPrice = unitPriceForQuantity(cartCount + qty);
  return (
    <div className="pdp section-shell">
      <div className="pdp__gallery">
        <img src="/assets/seruni-hijab.png" alt={`Hijab motif ${selectedProduct.name}`} style={{ objectPosition: selectedProduct.pos }} />
        <div>
          <img src="/assets/seruni-hijab.png" alt="Detail motif" />
          <img src="/assets/seruni-hijab.png" alt="Detail bahan" />
        </div>
      </div>
      <div className="pdp__info">
        <p className="eyebrow">{t.bundleEyebrow}</p>
        <h1>{selectedProduct.name}</h1>
        <p className="price">{formatPrice(selectionPrice)}</p>
        <p className="lead">{t.productDescription}</p>
        <div className="stock-note">
          <Icon name="alert" />
          <div>
            <strong>{t.stock}</strong>
            <span>{t.cartHelp}</span>
          </div>
        </div>
        <fieldset>
          <legend>{t.filterAll}</legend>
          {products.map((item) => (
            <button
              aria-pressed={selectedProduct.variantId === item.variantId}
              className={`motif ${selectedProduct.variantId === item.variantId ? "active" : ""}`}
              key={item.variantId}
              onClick={() => setSelectedProduct(item)}
              type="button"
            >
              <img src="/assets/seruni-hijab.png" alt="" />
              {item.name}
            </button>
          ))}
        </fieldset>
        <div className="buy-row">
          <div className="stepper">
            <button onClick={() => setQty(Math.max(1, qty - 1))} type="button">−</button>
            <span>{qty}</span>
            <button onClick={() => setQty(Math.min(20, qty + 1))} type="button">+</button>
          </div>
          <button className="button button--primary" onClick={() => addToCart(selectedProduct, qty)} type="button">
            {t.add} <Icon name="bag" />
          </button>
        </div>
        <ul className="details">
          <li>
            <Icon name="check" />
            {t.productSize}
          </li>
          <li>
            <Icon name="check" />
            {t.productFinish}
          </li>
          <li>
            <Icon name="check" />
            {t.productPackaging}
          </li>
        </ul>
      </div>
    </div>
  );
}
