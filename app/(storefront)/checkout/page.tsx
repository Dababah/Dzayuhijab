"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import { copy } from "@/lib/data";
import { formatPrice } from "@/lib/currency";

export default function Checkout() {
  const { t } = useLanguage();
  return (
    <div className="checkout page section-shell">
      <div>
        <p className="eyebrow">{t.checkout}</p>
        <h1>{t.shippingDetails}</h1>
        <form className="checkout-form" action="#">
          <label>
            {t.fullName}
            <input placeholder={t.recipientName} />
          </label>
          <label>
            {t.whatsapp}
            <input placeholder="08xx xxxx xxxx" />
          </label>
          <label className="full">
            {t.fullAddress}
            <textarea placeholder={t.addressPlaceholder} />
          </label>
          <label>
            {t.city}
            <input placeholder="Sleman" />
          </label>
          <label>
            {t.postalCode}
            <input placeholder="55581" />
          </label>
          <Link
            href="/payment"
            className="button button--primary"
          >
            {t.createOrder} <Icon name="arrow" />
          </Link>
        </form>
      </div>
      <aside className="order-card">
        <h2>{t.orderSummary}</h2>
        <div className="cart-item">
          <img src="/assets/seruni-hijab.png" alt="" />
          <div>
            <strong>Seruni Senja</strong>
            <span>1 × {formatPrice(189000)}</span>
          </div>
        </div>
        <p>
          <span>{t.subtotal}</span>
          <b>{formatPrice(189000)}</b>
        </p>
        <p>
          <span>{t.shipping}</span>
          <b>{formatPrice(18000)}</b>
        </p>
        <p className="total">
          <span>{t.total}</span>
          <b>{formatPrice(207000)}</b>
        </p>
        <Link href="/payment" className="button button--primary">
          {t.createOrder} <Icon name="arrow" />
        </Link>
        <small>{t.terms}</small>
      </aside>
    </div>
  );
}
