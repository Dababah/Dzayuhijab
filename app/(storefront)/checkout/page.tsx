"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import { formatPrice } from "@/lib/currency";
import { useCart } from "@/components/CartDrawer";
import { unitPriceForQuantity } from "@/lib/data";

type CheckoutDetails = {
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  address: string;
};

const initialDetails: CheckoutDetails = {
  name: "",
  phone: "",
  province: "",
  city: "",
  district: "",
  address: "",
};

type CreatedOrder = {
  orderNumber: string;
  trackingToken: string;
  subtotal: number;
  shippingCost: number;
  uniqueCode: number;
  totalPayable: number;
  expiresAt: string;
};

export default function Checkout() {
  const { t } = useLanguage();
  const router = useRouter();
  const { cartItems, cartCount, cartSubtotal, clearCart } = useCart();
  const [details, setDetails] = useState(initialDetails);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const idempotencyKey = useRef("");
  const shippingCost = cartItems.length > 0 ? 18000 : 0;
  const unitPrice = unitPriceForQuantity(cartCount);

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (cartItems.length === 0 || submitting) return;

    setSubmitting(true);
    setError("");
    idempotencyKey.current ||= crypto.randomUUID();

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey.current,
        },
        body: JSON.stringify({
          items: cartItems.map(({ product, quantity }) => ({
            variantId: product.variantId,
            quantity,
          })),
          customer: details,
        }),
      });
      const payload = (await response.json()) as CreatedOrder & { code?: string };

      if (!response.ok) {
        const messages: Record<string, string> = {
          stock_unavailable: t.checkoutStockError,
          rate_limited: t.checkoutRateLimitError,
          invalid_checkout: t.checkoutInvalidError,
          pricing_unavailable: t.checkoutUnavailableError,
          retry_later: t.checkoutUnavailableError,
          product_unavailable: t.checkoutUnavailableError,
        };
        setError(messages[payload.code ?? ""] ?? t.checkoutError);
        return;
      }

      sessionStorage.setItem(
        `dzayu-order:${payload.orderNumber}`,
        JSON.stringify(payload),
      );
      clearCart();
      router.push(`/payment?order=${encodeURIComponent(payload.orderNumber)}`);
    } catch {
      setError(t.checkoutError);
    } finally {
      setSubmitting(false);
    }
  }

  function update(field: keyof CheckoutDetails, value: string) {
    setDetails((current) => ({ ...current, [field]: value }));
  }

  return (
    <div className="checkout page section-shell">
      <div>
        <p className="eyebrow">{t.checkout}</p>
        <h1>{t.shippingDetails}</h1>
        <form className="checkout-form" onSubmit={submitOrder}>
          <label>
            {t.fullName}
            <input
              autoComplete="name"
              id="checkout-name"
              maxLength={120}
              name="name"
              onChange={(event) => update("name", event.target.value)}
              required
              value={details.name}
            />
          </label>
          <label>
            {t.whatsapp}
            <input
              autoComplete="tel"
              id="checkout-phone"
              maxLength={24}
              name="phone"
              onChange={(event) => update("phone", event.target.value)}
              required
              type="tel"
              value={details.phone}
            />
          </label>
          <label>
            {t.province}
            <input
              autoComplete="address-level1"
              id="checkout-province"
              maxLength={100}
              name="province"
              onChange={(event) => update("province", event.target.value)}
              required
              value={details.province}
            />
          </label>
          <label>
            {t.city}
            <input
              autoComplete="address-level2"
              id="checkout-city"
              maxLength={100}
              name="city"
              onChange={(event) => update("city", event.target.value)}
              required
              value={details.city}
            />
          </label>
          <label>
            {t.district}
            <input
              id="checkout-district"
              maxLength={100}
              name="district"
              onChange={(event) => update("district", event.target.value)}
              required
              value={details.district}
            />
          </label>
          <label className="full">
            {t.fullAddress}
            <textarea
              autoComplete="street-address"
              id="checkout-address"
              maxLength={500}
              name="address"
              onChange={(event) => update("address", event.target.value)}
              required
              value={details.address}
            />
          </label>
          {error && <p className="checkout-error full" role="alert">{error}</p>}
          {cartItems.length > 0 ? (
            <button className="button button--primary full" disabled={submitting} type="submit">
              {submitting ? t.processing : t.createOrder}
              <Icon name="arrow" />
            </button>
          ) : (
            <Link href="/catalog" className="button button--primary full">
              {t.shop} <Icon name="arrow" />
            </Link>
          )}
        </form>
      </div>
      <aside className="order-card">
        <h2>{t.orderSummary}</h2>
        {cartItems.length === 0 ? (
          <p className="cart-empty">{t.cartEmpty}</p>
        ) : (
          cartItems.map(({ product, quantity }) => (
            <div className="cart-item" key={product.variantId}>
              <img src="/assets/seruni-hijab.png" alt={`Hijab motif ${product.name}`} style={{ objectPosition: product.pos }} />
              <div>
                <strong>{product.name}</strong>
                <span>{quantity} × {formatPrice(unitPrice)}</span>
              </div>
            </div>
          ))
        )}
        <p>
          <span>{t.subtotal}</span>
          <b>{formatPrice(cartSubtotal)}</b>
        </p>
        <p>
          <span>{t.shipping}</span>
          <b>{formatPrice(shippingCost)}</b>
        </p>
        <p className="total">
          <span>{t.total}</span>
          <b>{formatPrice(cartSubtotal + shippingCost)}</b>
        </p>
        <small>{t.terms}</small>
      </aside>
    </div>
  );
}
