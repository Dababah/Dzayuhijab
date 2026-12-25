"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { Icon } from "./Icon";
import { products, unitPriceForQuantity, type Product } from "@/lib/data";
import { useLanguage } from "./LanguageProvider";
import { formatPrice } from "@/lib/currency";

type CartItem = {
  product: Product;
  quantity: number;
};

type CartContextValue = {
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  cartItems: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: Product, quantity?: number) => void;
  clearCart: () => void;
  updateItemQuantity: (productName: string, quantity: number) => void;
  removeFromCart: (productName: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cartCount * unitPriceForQuantity(cartCount);

  useEffect(() => {
    const stored = localStorage.getItem("dzayu-cart");
    if (!stored) {
      setCartHydrated(true);
      return;
    }

    try {
      const parsed: unknown = JSON.parse(stored);
      if (!Array.isArray(parsed)) return;
      const restored = parsed.flatMap((item) => {
        if (
          !item ||
          typeof item !== "object" ||
          !("product" in item) ||
          !("quantity" in item) ||
          typeof item.quantity !== "number" ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1
        ) {
          return [];
        }
        const variantId =
          typeof item.product === "object" &&
          item.product !== null &&
          "variantId" in item.product &&
          typeof item.product.variantId === "string"
            ? item.product.variantId
            : "";
        const product = products.find((candidate) => candidate.variantId === variantId);
        return product ? [{ product, quantity: Math.min(item.quantity, 20) }] : [];
      });
      setCartItems(restored);
    } catch {
      console.error("Could not restore the saved cart.");
    } finally {
      setCartHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;
    localStorage.setItem("dzayu-cart", JSON.stringify(cartItems));
  }, [cartItems, cartHydrated]);

  const value = useMemo<CartContextValue>(
    () => ({
      cartOpen,
      setCartOpen,
      cartItems,
      cartCount,
      cartSubtotal,
      addToCart: (product, quantity = 1) => {
        setCartItems((items) => {
          const existing = items.find((item) => item.product.variantId === product.variantId);
          if (existing) {
            return items.map((item) =>
              item.product.variantId === product.variantId
                ? { ...item, quantity: Math.min(item.quantity + quantity, 20) }
                : item,
            );
          }
          return [...items, { product, quantity: Math.min(quantity, 20) }];
        });
        setCartOpen(true);
      },
      clearCart: () => setCartItems([]),
      updateItemQuantity: (productName, quantity) => {
        if (quantity < 1) {
          setCartItems((items) => items.filter((item) => item.product.variantId !== productName));
          return;
        }
        setCartItems((items) =>
          items.map((item) =>
            item.product.variantId === productName
              ? { ...item, quantity: Math.min(quantity, 20) }
              : item,
          ),
        );
      },
      removeFromCart: (productName) => {
        setCartItems((items) => items.filter((item) => item.product.variantId !== productName));
      },
    }),
    [cartOpen, cartItems, cartCount, cartSubtotal],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

export function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    cartItems,
    cartCount,
    cartSubtotal,
    updateItemQuantity,
    removeFromCart,
  } = useCart();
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
            {cartItems.length === 0 ? (
              <p className="cart-empty">{t.cartEmpty}</p>
            ) : (
              <>
                <div className="cart-lines">
                  {cartItems.map(({ product, quantity }) => (
                    <div className="cart-item" key={product.variantId}>
                      <img src="/assets/seruni-hijab.png" alt={`Hijab motif ${product.name}`} style={{ objectPosition: product.pos }} />
                      <div>
                        <strong>{product.name}</strong>
                        <span>{t.cartItem}</span>
                        <p>{formatPrice(unitPriceForQuantity(cartCount))}</p>
                        <div className="cart-quantity">
                          <button
                            type="button"
                            onClick={() => updateItemQuantity(product.variantId, quantity - 1)}
                            aria-label={`Decrease ${product.name} quantity`}
                          >
                            −
                          </button>
                          <span>{quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateItemQuantity(product.variantId, Math.min(quantity + 1, 20))}
                            aria-label={`Increase ${product.name} quantity`}
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(product.variantId)}
                            aria-label={`Remove ${product.name}`}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-summary">
                  <span>{t.cartSubtotal} · {cartCount}</span>
                  <strong>{formatPrice(cartSubtotal)}</strong>
                </div>
                <p className="cart-help">
                  <Icon name="clock" />
                  {t.cartHelp}
                </p>
                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="button button--primary"
                >
                  {t.cartCheckout} <Icon name="arrow" />
                </Link>
              </>
            )}
            <button className="text-button" onClick={() => setCartOpen(false)}>
              {t.cartContinue}
            </button>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
