"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Icon } from "./Icon";
import { copy } from "@/lib/data";
import { useLanguage } from "./LanguageProvider";
import { formatPrice } from "@/lib/currency";

type CartContextValue = {
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  cartCount: number;
  addToCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [cartCount, setCartCount] = useState(1);

  const value = useMemo<CartContextValue>(
    () => ({
      cartOpen,
      setCartOpen,
      cartCount,
      addToCart: () => {
        setCartCount((v) => v + 1);
        setCartOpen(true);
      },
    }),
    [cartOpen, cartCount],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

export function CartDrawer() {
  const { cartOpen, setCartOpen } = useCart();
  const { t } = useLanguage();
  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.button
            className="drawer-backdrop"
            onClick={() => setCartOpen(false)}
            aria-label="Tutup keranjang"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            className="cart-drawer"
            initial={{ x: "100%", rotateY: -4 }}
            animate={{ x: 0, rotateY: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: [0.2, 0, 0, 1] }}
          >
            <div className="drawer-head">
              <div>
                <p className="eyebrow">{t.cart}</p>
                <h2>{t.cartTitle}</h2>
              </div>
              <button className="icon-button" onClick={() => setCartOpen(false)}>
                ×
              </button>
            </div>
            <div className="cart-item">
              <img src="/assets/seruni-hijab.png" alt="Seruni Senja" />
              <div>
                <strong>Seruni Senja</strong>
                <span>{t.cartItem}</span>
                <p>{formatPrice(189000)}</p>
              </div>
            </div>
            <div className="cart-summary">
              <span>{t.cartSubtotal}</span>
              <strong>{formatPrice(189000)}</strong>
            </div>
            <p className="cart-help">
              <Icon name="clock" />
              {t.cartHelp}
            </p>
            <a
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="button button--primary"
            >
              {t.cartCheckout} <Icon name="arrow" />
            </a>
            <button className="text-button" onClick={() => setCartOpen(false)}>
              {t.cartContinue}
            </button>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
