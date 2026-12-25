"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/Icon";
import { SectionTitle } from "@/components/SectionTitle";
import { ProductCard } from "@/components/ProductCard";
import { products } from "@/lib/data";
import { formatPrice } from "@/lib/currency";
import { useCart } from "@/components/CartDrawer";
import { useLanguage } from "@/components/LanguageProvider";
import { VantaEffect } from "@/components/VantaEffect";
import Lottie from "lottie-react";
import { Annotate } from "react-rough-notation";
import { getWhatsAppBusinessHref } from "@/lib/contact";

export function HomeSections() {
  const { addToCart } = useCart();
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const whatsappHref = getWhatsAppBusinessHref("Halo Dzayu Hijab, saya ingin bertanya tentang produk.");
  const reveal = {
    initial: { opacity: 0, y: reduce ? 0 : 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.18 },
    transition: { duration: 0.5, ease: [0.2, 0, 0, 1] as [number, number, number, number] },
  };

  return (
    <>
      <section className="hero">
        <VantaEffect />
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
            <Annotate type="highlight" color="#b5b6db" strokeWidth={2} padding={4} delay={200}>
              {t.hero.split(" ").map((word, i) => (
                <motion.span
                  key={`hero-word-${i}-${word}`}
                  initial={{ opacity: 0, y: reduce ? 0 : 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.05, duration: 0.48, ease: [0.2, 0, 0, 1] }}
                >
                  {word}{" "}
                </motion.span>
              ))}
            </Annotate>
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
            <Link className="button button--white" href="/catalog" key="shop-link">
              {t.shop}
              <Icon name="arrow" />
            </Link>
            <a key="story-link" className="button button--glass" href="#story">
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
        <Lottie
          animationUrl="https://assets9.lottiefiles.com/packages/lf20_jcikwtux.json"
          loop
          autoplay
          speed={0.8}
          style={{ width: 120, height: 120, margin: "0 auto 24px" }}
        />
        {t.values.map((v, i) => (
          <motion.div
            {...reveal}
            transition={{ ...reveal.transition, delay: i * 0.06 }}
            key={`value-${i}`}
          >
            <span key={`value-number-${i}`}>0{i + 1}</span>
            <strong key={`value-title-${i}`}>{v}</strong>
            <p key={`value-description-${i}`}>{t.valueDesc[i]}</p>
          </motion.div>
        ))}
      </section>

      <motion.section {...reveal} className="collection section-shell" key="collection-section">
        <SectionTitle key="collection-title" eyebrow={t.catalog} title={t.featured} body={t.featuredSub} />
        <div className="product-grid" key="collection-products">
          {products.map((product, i) => (
            <ProductCard
              product={product}
              key={product.name}
              onAdd={addToCart}
              labels={t}
            />
          ))}
        </div>
        <Link className="text-link" href="/catalog" key="collection-link">
          {t.viewAll} <Icon name="arrow" />
        </Link>
      </motion.section>

      <section id="story" className="story section-shell">
        <motion.div {...reveal} className="story__visual">
          <img
            key="story-image"
            src="/assets/WhatsApp%20Image%202026-12-01%20at%2010.07.26.jpeg"
            alt="Dzayu Hijab's limited-run patterned hijab collection"
            loading="lazy"
            decoding="async"
          />
          <span key="story-establishment">Est. Sleman · 2026</span>
        </motion.div>
        <motion.div {...reveal} className="story__copy">
          <p className="eyebrow" key="story-eyebrow">{t.storyTitle}</p>
          <h2 key="story-heading">{t.storySub}</h2>
          <div className="ornament" key="story-ornament" />
          <p key="story-intro">{t.storyIntro}</p>
          <p className="signature" key="story-signature">{t.storySignature}</p>
        </motion.div>
      </section>

      <motion.section {...reveal} className="bundle" key="bundle-section">
        <div key="bundle-copy">
          <p className="eyebrow eyebrow--light">{t.bundleEyebrow}</p>
          <h2>{t.bundle}</h2>
          <p>{t.bundleSub}</p>
        </div>
        <div className="bundle__tiers" key="bundle-tiers">
          <div>
            <span>{t.tier1}</span>
            <strong>{formatPrice(189000)}</strong>
            <small>{t.tier1Desc}</small>
          </div>
          <div className="is-best">
            <em>{t.tier2Badge}</em>
            <span>{t.tier2}</span>
            <strong>{formatPrice(359000)}</strong>
            <small>{t.tier2Desc}</small>
          </div>
          <div>
            <span>{t.tier3}</span>
            <strong>{formatPrice(519000)}</strong>
            <small>{t.tier3Desc}</small>
          </div>
        </div>
        <div className="bundle__cta" key="bundle-cta">
          <Link href="/catalog" className="btn btn--primary">{t.channelCheckout} →</Link>
        </div>
      </motion.section>

      <section id="channels" className="channels section-shell">
        <SectionTitle
          eyebrow={t.channelsEyebrow}
          title={t.channelsTitle}
          body={t.channelsBody}
        />
        <div className="channel-grid">
          <a href="https://www.instagram.com/hijab.bydzayu_/" target="_blank" rel="noreferrer">
            <Icon name="instagram" size={20} />
            <div>
              <strong>{t.channelInstagram}</strong>
              <small>{t.channelIGHandle}</small>
            </div>
            <Icon name="arrow" size={16} />
          </a>
          {whatsappHref ? (
            <a href={whatsappHref} target="_blank" rel="noreferrer">
              <Icon name="whatsapp" size={20} />
              <div>
                <strong>{t.channelWhatsApp}</strong>
                <small>{t.channelWADesc}</small>
              </div>
              <Icon name="arrow" size={16} />
            </a>
          ) : (
            <div>
              <Icon name="whatsapp" size={20} />
              <div>
                <strong>{t.channelWhatsApp}</strong>
                <small>{t.channelWADesc}</small>
              </div>
            </div>
          )}
          <a href="https://www.tiktok.com/@dzayuhijab" target="_blank" rel="noreferrer">
            <Icon name="tiktok" size={20} />
            <div>
              <strong>{t.channelTikTok}</strong>
              <small>{t.channelTKHandle}</small>
            </div>
            <Icon name="arrow" size={16} />
          </a>
        </div>
      </section>
    </>
  );
}
