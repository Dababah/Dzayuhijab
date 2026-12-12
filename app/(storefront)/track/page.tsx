"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import { formatPrice } from "@/lib/currency";

type TrackedOrder = {
  orderNumber: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  totalPayable: number;
  expiresAt: string;
  shippingStatus: string;
  trackingNumber: string | null;
  items: Array<{ name: string; motif: string; quantity: number }>;
};

export default function Track() {
  const { t } = useLanguage();
  const [orderNumber, setOrderNumber] = useState("");
  const [trackingToken, setTrackingToken] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const response = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, trackingToken }),
      });
      if (!response.ok) {
        setError(response.status === 404 ? t.trackNotFound : t.checkoutError);
        return;
      }
      setOrder((await response.json()) as TrackedOrder);
    } catch {
      setError(t.checkoutError);
    } finally {
      setLoading(false);
    }
  }

  const paymentStatus = order
    ? {
        PENDING: t.pendingPayment,
        PAID: t.statusPaid,
        EXPIRED: t.statusExpired,
        CANCELLED: t.statusCancelled,
      }[order.paymentStatus] ?? order.paymentStatus
    : "";

  return (
    <div className="narrow-page track-page">
      <p className="eyebrow">{t.track}</p>
      <h1>{t.orderStatus}</h1>
      <p>{t.trackingPrompt}</p>
      <form className="track-form" onSubmit={submit}>
        <label>
          {t.orderNumber}
          <input
            autoComplete="off"
            id="track-order-number"
            maxLength={16}
            name="orderNumber"
            onChange={(event) => setOrderNumber(event.target.value.toUpperCase())}
            placeholder="DZY-A1B2C3D4E5F6"
            required
            value={orderNumber}
          />
        </label>
        <label>
          {t.trackingToken}
          <input
            autoComplete="off"
            id="track-token"
            maxLength={100}
            name="trackingToken"
            onChange={(event) => setTrackingToken(event.target.value.trim())}
            required
            value={trackingToken}
          />
        </label>
        {error && <p className="checkout-error" role="alert">{error}</p>}
        <button className="button button--primary" disabled={loading} type="submit">
          {loading ? t.processing : t.trackOrder} <Icon name="arrow" />
        </button>
      </form>
      {order && (
        <section className="tracking-result" aria-live="polite">
          <div className="tracking-result__head">
            <div>
              <span>{t.orderNumber}</span>
              <strong>{order.orderNumber}</strong>
            </div>
            <span className="status-pill pending">{paymentStatus}</span>
          </div>
          <ul>
            {order.items.map((item) => (
              <li key={`${item.name}-${item.motif}`}>
                <span>{item.motif}</span>
                <strong>× {item.quantity}</strong>
              </li>
            ))}
          </ul>
          <p>
            <span>{t.total}</span>
            <strong>{formatPrice(order.totalPayable)}</strong>
          </p>
          {order.trackingNumber && (
            <p>
              <span>{t.trackingNumber}</span>
              <strong>{order.trackingNumber}</strong>
            </p>
          )}
        </section>
      )}
      <div className="privacy-note">
        <Icon name="check" />
        <span>{t.orderDataProtected}</span>
      </div>
    </div>
  );
}
