"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { Brand } from "./Brand";
import { copy, type Lang } from "@/lib/data";
import { useLanguage } from "./LanguageProvider";
import { useCart } from "./CartDrawer";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { lang, setLang } = useLanguage();
  const { cartCount, setCartOpen } = useCart();
  const t = copy[lang as keyof typeof copy];

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="nav">
        <Brand />
        <nav className={menuOpen ? "nav__links is-open" : "nav__links"} aria-label="Navigasi utama">
          <Link href="/" className={pathname === "/" ? "active" : ""}>
            {t.home}
          </Link>
          <Link href="/catalog" className={pathname === "/catalog" ? "active" : ""}>
            {t.catalog}
          </Link>
          <a href="/#story">{t.story}</a>
          <Link href="/track" className={pathname === "/track" ? "active" : ""}>
            {t.track}
          </Link>
        </nav>
        <div className="nav__actions">
          <label className="language">
            <span className="sr-only">Pilih bahasa</span>
            <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} aria-label="Pilih bahasa">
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
            aria-label="Buka menu"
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
          className={pathname === "/howaski" ? "active" : ""}
          onClick={() => setCartOpen(false)}
          aria-label={t.admin}
        >
          <Icon name="wallet" size={20} />
          <span>{t.admin}</span>
        </button>
      </nav>
    </>
  );
}
