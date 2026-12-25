"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import { formatPrice } from "@/lib/currency";
import { getWhatsAppBusinessHref } from "@/lib/contact";

type CreatedOrder = {
  orderNumber: string;
  trackingToken: string;
  subtotal: number;
  shippingCost: number;
  uniqueCode: number;
  totalPayable: number;
  expiresAt: string;
};

type TrackedOrder = {
  paymentStatus: string;
  fulfillmentStatus: string;
  trackingNumber: string | null;
};

function PaymentDetails() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order") ?? "";
  const [order, setOrder] = useState<CreatedOrder | null>(null);
  const [status, setStatus] = useState<TrackedOrder | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!orderNumber) return;
    const stored = sessionStorage.getItem(`dzayu-order:${orderNumber}`);
    if (!stored) return;

    try {
      const saved = JSON.parse(stored) as CreatedOrder;
      if (saved.orderNumber !== orderNumber || !saved.trackingToken) return;
      setOrder(saved);
      void fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: saved.orderNumber,
          trackingToken: saved.trackingToken,
        }),
      })
        .then(async (response) => {
          if (!response.ok) return;
          const tracked = (await response.json()) as TrackedOrder;
          setStatus(tracked);
        })
        .catch(() => undefined);
    } catch {
      sessionStorage.removeItem(`dzayu-order:${orderNumber}`);
    }
  }, [orderNumber]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!order) {
    return (
      <div className="narrow-page payment-missing">
        <p>{t.paymentSessionMissing}</p>
        <Link className="button button--primary" href="/track">
          {t.trackOrder} <Icon name="arrow" />
        </Link>
      </div>
    );
  }

  const remaining = Math.max(0, Date.parse(order.expiresAt) - now);
  const hours = Math.floor(remaining / 3_600_000);
  const minutes = Math.floor((remaining % 3_600_000) / 60_000);
  const seconds = Math.floor((remaining % 60_000) / 1_000);
  const message = `Halo Dzayu, saya ingin konfirmasi pembayaran pesanan ${order.orderNumber} sebesar ${order.totalPayable.toLocaleString("id-ID")} (kode unik ${order.uniqueCode}).`;
  const paid = status?.paymentStatus === "PAID";
  const whatsappHref = getWhatsAppBusinessHref(message) ?? `https://wa.me/?text=${encodeURIComponent(message)}`;

  return (
    <div className="payment narrow-page">
      <span className={`status-pill ${paid ? "paid" : "pending"}`}>
        <Icon name={paid ? "check" : "clock"} />
        {paid ? t.orderStatus : t.pendingPayment}
      </span>
      <h1>{t.completeQris}</h1>
      <p>{t.stockReserved}</p>
      <div className="payment-order-reference">
        <span>{t.orderNumber}</span>
        <strong>{order.orderNumber}</strong>
      </div>
      {!paid && (
        <div className="countdown">
          <span>{t.completeWithin}</span>
          <strong>
            {String(hours).padStart(2, "0")} : {String(minutes).padStart(2, "0")} : {String(seconds).padStart(2, "0")}
          </strong>
          <small>{t.autoCancel}</small>
        </div>
      )}
      <div className="qris">
        <Image
          className="qris-image"
          src="/assets/WhatsApp%20Image%202026-11-29%20at%2021.50.27.jpeg"
          alt={t.completeQris}
          width={768}
          height={1024}
          priority
        />
        <p>{t.totalPlusUnique}</p>
        <strong>{formatPrice(order.totalPayable)}</strong>
        <small>{t.payExact}</small>
      </div>
      <div className="warning">
        <Icon name="alert" />
        <span>{t.notPaidUntilVerified}</span>
      </div>
      <div className="tracking-credentials">
        <p>{t.trackingToken}</p>
        <code>{order.trackingToken}</code>
      </div>
      <a
        className="button button--primary"
        href={whatsappHref}
        rel="noreferrer"
        target="_blank"
      >
        {t.confirmViaWhatsapp} <Icon name="arrow" />
      </a>
      <Link className="text-button" href="/track">
        {t.trackOrder}
      </Link>
    </div>
  );
}

export default function Payment() {
  return (
    <Suspense fallback={<div className="narrow-page" aria-busy="true" />}>
      <PaymentDetails />
    </Suspense>
  );
}
