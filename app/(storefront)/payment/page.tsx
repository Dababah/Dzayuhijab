"use client";

import Image from "next/image";
import { Icon } from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import { formatPrice } from "@/lib/currency";

export default function Payment() {
  const { t } = useLanguage();
  return (
    <div className="payment narrow-page">
      <span className="status-pill pending">
        <Icon name="clock" />
        {t.pendingPayment}
      </span>
      <h1>{t.completeQris}</h1>
      <p>
        {t.orderCreated} <strong>DZY-8K4P2M</strong>. {t.stockReserved}
      </p>
      <div className="countdown">
        <span>{t.completeWithin}</span>
        <strong>05 : 42 : 18</strong>
        <small>{t.autoCancel}</small>
      </div>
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
        <strong>{formatPrice(207314)}</strong>
        <small>{t.payExact}</small>
      </div>
      <div className="warning">
        <Icon name="alert" />
        <span>{t.notPaidUntilVerified}</span>
      </div>
      <button className="button button--primary">
        {t.confirmViaWhatsapp} <Icon name="arrow" />
      </button>
    </div>
  );
}
