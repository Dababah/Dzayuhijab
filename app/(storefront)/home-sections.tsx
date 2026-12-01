"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/Icon";
import { SectionTitle } from "@/components/SectionTitle";
import { ProductCard } from "@/components/ProductCard";
import { copy, products } from "@/lib/data";
import { formatPrice } from "@/lib/currency";
import { useCart } from "@/components/CartDrawer";
import { useLanguage } from "@/components/LanguageProvider";

export function HomeSections() {
  const { addToCart } = useCart();
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const reveal = {
    initial: { opacity: 0, y: reduce ? 0 : 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.48, ease: [0.2, 0, 0, 1] as [number, number, number, number] },
  };

  return (
    <>
      <section className="hero">
        <div className="hero__image" aria-hidden>
          <div className="satin satin--one" />
          <div className="satin satin--two" />
        </div>
        <div className="hero__overlay" />
        <div className="hero__content">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.48 }}
            className="eyebrow eyebrow--light"
          >
            {t.eyebrow}
          </motion.p>
          <h1 aria-label={t.hero}>
            {t.hero.split(" ").map((word, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: reduce ? 0 : 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 + i * 0.06, duration: 0.48, ease: [0.2, 0, 0, 1] }}
              >
                {word}{" "}
              </motion.span>
            ))}
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="hero__sub"
          >
            {t.sub}
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.62 }}
            className="hero__ctas"
          >
            <Link className="button button--white" href="/catalog">
              {t.shop}
              <Icon name="arrow" />
            </Link>
            <a className="button button--glass" href="#story">
              {t.storyCta}
            </a>
          </motion.div>
        </div>
        <div className="hero__batch">
          <span className="status-dot" />
          <strong>{t.close}</strong>
          <span>{t.stock}</span>
        </div>
        <div className="scroll-hint">
          SCROLL <span />
        </div>
      </section>

      <section className="values section-shell">
        {t.values.map((v, i) => (
          <motion.div {...reveal} transition={{ ...reveal.transition, delay: i * 0.06 }} key={v}>
            <span>0{i + 1}</span>
            <strong>{v}</strong>
            <p>{t.valueDesc[i]}</p>
          </motion.div>
        ))}
      </section>

      <motion.section {...reveal} className="collection section-shell">
        <SectionTitle eyebrow={t.catalog} title={t.featured} body={t.featuredSub} />
        <div className="product-grid">
          {products.map((product, i) => (
            <ProductCard
              product={product}
              index={i}
              key={product.name}
              onAdd={addToCart}
              labels={t}
            />
          ))}
        </div>
        <Link className="text-link" href="/catalog">
          {t.viewAll} <Icon name="arrow" />
        </Link>
      </motion.section>

      <section id="story" className="story section-shell">
        <motion.div {...reveal} className="story__visual">
          <img src="/assets/dzayu-brand.jpg" alt="Monogram Dzayu Hijab di atas kain satin biru" />
          <span>Est. Sleman · 2026</span>
        </motion.div>
        <motion.div {...reveal} className="story__copy">
          <p className="eyebrow">{t.storyTitle}</p>
          <h2>{t.storySub}</h2>
          <div className="ornament" />
          <p>{t.storyIntro}</p>
          <p className="signature">{t.storySignature}</p>
          <a className="text-link" href="#">
            {t.storyReadMore} <Icon name="arrow" />
          </a>
        </motion.div>
      </section>

      <motion.section {...reveal} className="bundle">
        <div>
          <p className="eyebrow eyebrow--light">{t.bundleEyebrow}</p>
          <h2>{t.bundle}</h2>
          <p>{t.bundleSub}</p>
        </div>
        <div className="bundle__tiers">
          <div>
            <span>1</span>
            <strong>{formatPrice(189000)}</strong>
            <small>{t.viewAll}</small>
          </div>
          <div className="is-best">
            <em>{t.bundle}</em>
            <span>2</span>
            <strong>{formatPrice(359000)}</strong>
            <small>{t.viewAll}</small>
          </div>
          <div>
            <span>3</span>
            <strong>{formatPrice(519000)}</strong>
            <small>{t.viewAll}</small>
          </div>
        </div>
      </motion.section>

      <section className="channels section-shell">
        <SectionTitle
          eyebrow={t.channelsEyebrow}
          title={t.channelsTitle}
          body={t.channelsBody}
        />
        <div className="channel-grid">
          <a href="#">
            <span>IG</span>
            <div>
              <strong>{t.channelInstagram}</strong>
              <small>{t.channelIGHandle}</small>
            </div>
            <Icon name="arrow" />
          </a>
          <a href="#">
            <span>WA</span>
            <div>
              <strong>{t.channelWhatsApp}</strong>
              <small>{t.channelWADesc}</small>
            </div>
            <Icon name="arrow" />
          </a>
          <a href="#">
            <span>TK</span>
            <div>
              <strong>{t.channelTikTok}</strong>
              <small>{t.channelTKHandle}</small>
            </div>
            <Icon name="arrow" />
          </a>
        </div>
      </section>
    </>
  );
}
