"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { Brand } from "./Brand";
import type { Lang } from "@/lib/data";
import { useLanguage } from "./LanguageProvider";
import { useCart } from "./CartDrawer";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();
  const { cartCount, setCartOpen } = useCart();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="nav">
        <Brand />
        <nav className={menuOpen ? "nav__links is-open" : "nav__links"} aria-label="Main navigation">
          <Link href="/" className={pathname === "/" ? "active" : ""} aria-current={pathname === "/" ? "page" : undefined}>
            {t.home}
          </Link>
          <Link href="/catalog" className={pathname === "/catalog" ? "active" : ""} aria-current={pathname === "/catalog" ? "page" : undefined}>
            {t.catalog}
          </Link>
          <a href="/#story">{t.story}</a>
          <Link href="/track" className={pathname === "/track" ? "active" : ""} aria-current={pathname === "/track" ? "page" : undefined}>
            {t.track}
          </Link>
        </nav>
        <div className="nav__actions">
          <label className="language">
            <span className="sr-only">Select language</span>
            <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} aria-label="Select language">
              <option value="id">ID · Indonesia</option>
              <option value="en">EN · English</option>
              <option value="zh">中文 · Simplified</option>
              <option value="ja">JA · 日本語</option>
              <option value="ko">KO · 한국어</option>
              <option value="th">TH · ภาษาไทย</option>
            </select>
            <Icon name="chevron" size={16} />
          </label>
          <button
            className="icon-button bag-button"
            onClick={() => setCartOpen(true)}
            aria-label={`Keranjang, ${cartCount} item`}
          >
            <Icon name="bag" />
            <span>{cartCount}</span>
          </button>
          <button
            className="icon-button menu-button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            <Icon name="menu" />
          </button>
        </div>
      </header>

      <nav className="bottom-tab">
        <Link href="/" className={pathname === "/" ? "active" : ""} aria-label={t.home}>
          <Icon name="grid" size={20} />
          <span>{t.home}</span>
        </Link>
        <Link href="/catalog" className={pathname === "/catalog" ? "active" : ""} aria-label={t.catalog}>
          <Icon name="box" size={20} />
          <span>{t.catalog}</span>
        </Link>
        <a href="/#story" aria-label={t.story}>
          <Icon name="alert" size={20} />
          <span>{t.story}</span>
        </a>
        <Link href="/track" className={pathname === "/track" ? "active" : ""} aria-label={t.track}>
          <Icon name="clock" size={20} />
          <span>{t.track}</span>
        </Link>
        <button
          className={cartCount > 0 ? "has-items" : ""}
          onClick={() => setCartOpen(true)}
          aria-label={`${t.cart}, ${cartCount} item`}
        >
          <Icon name="bag" size={20} />
          <span>{t.cart}</span>
          <small>{cartCount}</small>
        </button>
      </nav>
    </>
  );
}
