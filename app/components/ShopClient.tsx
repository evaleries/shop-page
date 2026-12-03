"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CartSidebar } from "./CartSidebar";
import { ConfirmDialog } from "./ConfirmDialog";
import { ProductCard } from "./ProductCard";
import { ToastContainer } from "./ToastContainer";
import { formatPrice } from "../data/products";
import type {
  CartItem,
  DialogState,
  Product,
  ToastMessage,
  ToastVariant,
} from "../types/shop";

interface ShopClientProps {
  initialProducts: Product[];
}

/**
 * Main interactive storefront component ported from sample.html to modern Next.js.
 */
export function ShopClient({ initialProducts }: ShopClientProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [dialog, setDialog] = useState<DialogState>({ type: "none" });
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  // Debounce search input for smooth filtering on larger catalogs.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim().toLowerCase());
    }, 150);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Clean up pending toast timers on unmount.
  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastVariant = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      const timer = setTimeout(() => {
        dismissToast(id);
      }, 3000);
      toastTimersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  const filteredProducts = useMemo(() => {
    if (!debouncedSearch) return initialProducts;
    return initialProducts.filter(
      (product) =>
        product.name.toLowerCase().includes(debouncedSearch) ||
        product.category.toLowerCase().includes(debouncedSearch)
    );
  }, [initialProducts, debouncedSearch]);

  const { totalQuantity, totalPrice } = useMemo(() => {
    return cart.reduce(
      (acc, item) => {
        acc.totalQuantity += item.quantity;
        acc.totalPrice += item.product.price * item.quantity;
        return acc;
      },
      { totalQuantity: 0, totalPrice: 0 }
    );
  }, [cart]);

  const handleAddToCart = useCallback(
    (product: Product, quantityToAdd: number) => {
      const safeQty = Math.max(1, Math.floor(quantityToAdd));
      setCart((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + safeQty }
              : item
          );
        }
        return [...prev, { product, quantity: safeQty }];
      });

      pushToast(
        `已將「${product.name}」加入購物車`,
        `加入數量：${safeQty} 件（${formatPrice(product.price * safeQty)}）`,
        "success"
      );
    },
    [pushToast]
  );

  const handleUpdateQuantity = useCallback(
    (productId: number, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.product.id !== productId) return item;
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          })
          .filter((item): item is CartItem => item !== null)
      );
    },
    []
  );

  const handleSetQuantity = useCallback(
    (productId: number, quantity: number) => {
      const safeQty = Math.max(1, Math.floor(quantity));
      setCart((prev) =>
        prev.map((item) =>
          item.product.id === productId ? { ...item, quantity: safeQty } : item
        )
      );
    },
    []
  );

  const handleConfirmRemove = useCallback(
    (productId: number) => {
      const target = cart.find((item) => item.product.id === productId);
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      setDialog({ type: "none" });
      if (target) {
        pushToast(
          `已從購物車移除「${target.product.name}」`,
          undefined,
          "info"
        );
      }
    },
    [cart, pushToast]
  );

  const clearSearch = () => {
    setSearchInput("");
    setDebouncedSearch("");
  };

  const handleConfirmCheckout = () => {
    setIsCheckingOut(true);
    setTimeout(() => {
      setCart([]);
      setIsCheckingOut(false);
      setDialog({ type: "none" });
      setIsCartOpen(false);
      pushToast(
        "結帳成功！感謝您的購買",
        `已完成 ${totalQuantity} 件商品結帳，總金額 ${formatPrice(totalPrice)}`,
        "success"
      );
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-base-200 text-base-content">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="navbar mb-6 flex-wrap justify-between gap-4 rounded-box bg-neutral px-6 py-4 text-neutral-content shadow-md">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              精品商店
            </h1>
            <p className="mt-0.5 text-sm text-neutral-content/70">
              精選科技配件與數位周邊商品
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`開啟購物車，目前共 ${totalQuantity} 件商品`}
            className="btn btn-secondary gap-2"
          >
            <span aria-hidden="true">🛒</span>
            <span>購物車</span>
            <span className="badge badge-sm bg-base-100 font-bold text-secondary">
              {totalQuantity}
            </span>
          </button>
        </header>

        <section
          aria-label="搜尋商品"
          className="card mb-6 border border-base-300 bg-base-100 shadow-xs"
        >
          <div className="card-body flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="input input-bordered flex w-full flex-1 items-center gap-2">
              <span aria-hidden="true" className="text-base-content/50">
                🔍
              </span>
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="搜尋商品名稱或分類（例如：耳機、鍵盤、音訊）..."
                aria-label="搜尋商品"
                className="grow"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="清除搜尋"
                  className="btn btn-ghost btn-xs btn-circle"
                >
                  ×
                </button>
              )}
            </label>

            <p className="text-sm text-base-content/70">
              顯示{" "}
              <span className="font-semibold text-base-content">
                {filteredProducts.length}
              </span>{" "}
              項商品
            </p>
          </div>
        </section>

        <main>
          {filteredProducts.length === 0 ? (
            <div className="card border border-dashed border-base-300 bg-base-100 py-16 text-center">
              <div className="card-body items-center p-0">
                <p className="text-base font-medium text-base-content/70">
                  找不到符合「{searchInput}」的商品
                </p>
                <button
                  type="button"
                  onClick={clearSearch}
                  className="btn btn-neutral btn-sm mt-4"
                >
                  顯示全部商品
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <CartSidebar
        isOpen={isCartOpen}
        items={cart}
        totalQuantity={totalQuantity}
        totalPrice={totalPrice}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onSetQuantity={handleSetQuantity}
        onRequestRemove={(item) => setDialog({ type: "remove", item })}
        onRequestCheckout={() => setDialog({ type: "checkout" })}
      />

      <ConfirmDialog
        dialog={dialog}
        items={cart}
        totalQuantity={totalQuantity}
        totalPrice={totalPrice}
        isSubmitting={isCheckingOut}
        onCancel={() => setDialog({ type: "none" })}
        onConfirmRemove={handleConfirmRemove}
        onConfirmCheckout={handleConfirmCheckout}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
