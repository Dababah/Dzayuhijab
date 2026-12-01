"use client";

import { Icon } from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import { copy } from "@/lib/data";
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
        <div className="fake-qr" aria-label="Placeholder kode QRIS" />
        <p>{t.totalPlusUnique}</p>
        <strong>
          {formatPrice(207000)}<strong>.314</strong>
        </strong>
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
