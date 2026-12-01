"use client";

import Link from "next/link";
import { Brand } from "./Brand";
import { useLanguage } from "./LanguageProvider";
import { copy } from "@/lib/data";

export function Footer() {
  const { t } = useLanguage();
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
        <Link href="/howaski">{t.admin}</Link>
      </div>
      <div>
        <strong>{t.language}</strong>
        <a href="#">{t.language}</a>
        <a href="#">{t.language}</a>
        <a href="#">{t.language}</a>
      </div>
      <div>
        <strong>Dari Sleman, Yogyakarta</strong>
        <p>Senin–Sabtu, 09.00–17.00 WIB</p>
      </div>
      <small>© 2026 Dzayu Hijab. Hak cipta dilindungi.</small>
    </footer>
  );
}
