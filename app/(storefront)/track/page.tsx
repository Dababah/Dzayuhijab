"use client";

import { Icon } from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import { copy } from "@/lib/data";

export default function Track() {
  const { t } = useLanguage();
  return (
    <div className="narrow-page">
      <p className="eyebrow">{t.track}</p>
      <h1>{t.orderStatus}</h1>
      <p>{t.trackingPrompt}</p>
      <form className="track-form" action="#">
        <label>
          {t.orderNumber}
          <input placeholder="Contoh: DZY-8K4P2M" />
        </label>
        <label>
          {t.trackingToken}
          <input placeholder="6 karakter" />
        </label>
        <button className="button button--primary">
          {t.trackOrder} <Icon name="arrow" />
        </button>
      </form>
      <div className="privacy-note">
        <Icon name="check" />
        <span>{t.orderDataProtected}</span>
      </div>
    </div>
  );
}
