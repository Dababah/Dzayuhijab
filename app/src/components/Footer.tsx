"use client";

import Link from "next/link";
import { Brand } from "./Brand";
import { Icon } from "./Icon";
import { useLanguage } from "./LanguageProvider";
import { type Lang } from "@/lib/data";
import { getWhatsAppBusinessHref } from "@/lib/contact";

export function Footer() {
  const { t, lang, setLang } = useLanguage();
  const whatsappHref = getWhatsAppBusinessHref("Halo Dzayu Hijab, saya ingin bertanya tentang produk.");
  return (
    <footer>
      <div>
        <Brand light />
        <p>
          {t.home}
          <br />
          {t.featuredSub}
        </p>
      </div>
      <div>
        <strong>{t.catalog}</strong>
        <Link href="/catalog">{t.catalog}</Link>
        <Link href="/track">{t.track}</Link>
      </div>
      <div>
        <strong>{t.language}</strong>
        <label className="footer-language">
          <span className="sr-only">Select language</span>
          <select id="footer-language" name="language" value={lang} onChange={(event) => setLang(event.target.value as Lang)} aria-label="Select language">
            <option value="id">ID · Indonesia</option>
            <option value="en">EN · English</option>
            <option value="zh">中文 · Simplified</option>
            <option value="ja">JA · 日本語</option>
            <option value="ko">KO · 한국어</option>
            <option value="th">TH · ภาษาไทย</option>
          </select>
        </label>
      </div>
      <div>
        <strong>Dari Sleman, Yogyakarta</strong>
        <p>Senin–Sabtu, 09.00–17.00 WIB</p>
        <div className="footer-social">
          <a href="https://www.instagram.com/hijab.bydzayu_/" target="_blank" rel="noreferrer" aria-label="Instagram Dzayu Hijab">
            <Icon name="instagram" size={18} />
          </a>
          {whatsappHref && (
            <a href={whatsappHref} target="_blank" rel="noreferrer" aria-label="WhatsApp Dzayu Hijab">
              <Icon name="whatsapp" size={18} />
            </a>
          )}
          <a href="https://www.tiktok.com/@dzayuhijab" target="_blank" rel="noreferrer" aria-label="TikTok Dzayu Hijab">
            <Icon name="tiktok" size={18} />
          </a>
        </div>
      </div>
      <small>© {new Date().getFullYear()} Dzayu Hijab. Hak cipta dilindungi.</small>
    </footer>
  );
}
