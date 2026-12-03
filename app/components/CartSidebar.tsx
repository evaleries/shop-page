"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { formatPrice } from "../data/products";
import type { CartItem } from "../types/shop";

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (productId: number, delta: number) => void;
  onSetQuantity: (productId: number, quantity: number) => void;
  onRequestRemove: (item: CartItem) => void;
}

function CartItemRow({
  item,
  onUpdateQuantity,
  onSetQuantity,
  onRequestRemove,
}: CartItemRowProps) {
  const [draftQty, setDraftQty] = useState<string | null>(null);
  const displayQty = draftQty ?? String(item.quantity);

  const commitDraft = () => {
    if (draftQty === null) return;
    const parsed = parseInt(draftQty, 10);
    setDraftQty(null);
    if (Number.isNaN(parsed)) {
      return;
    }
    if (parsed <= 0) {
      onRequestRemove(item);
      return;
    }
    if (parsed !== item.quantity) {
      onSetQuantity(item.product.id, parsed);
    }
  };

  return (
    <div className="flex items-start gap-3 border-b border-base-200 py-4">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-box bg-base-200 text-2xl">
        <span role="img" aria-label={item.product.name}>
          {item.product.icon}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-sm font-semibold">
            {item.product.name}
          </h3>
          <button
            type="button"
            onClick={() => onRequestRemove(item)}
            aria-label={`移除 ${item.product.name}`}
            className="btn btn-ghost btn-xs shrink-0 text-error"
          >
            移除
          </button>
        </div>

        <p className="mt-0.5 text-sm font-bold text-secondary">
          {formatPrice(item.product.price)}
          <span className="ml-2 text-xs font-normal text-base-content/60">
            小計 {formatPrice(item.product.price * item.quantity)}
          </span>
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <div className="join">
            <button
              type="button"
              aria-label={`減少 ${item.product.name} 數量`}
              onClick={() => {
                if (item.quantity <= 1) {
                  onRequestRemove(item);
                } else {
                  onUpdateQuantity(item.product.id, -1);
                }
              }}
              className="btn btn-xs join-item px-2"
            >
              -
            </button>

            <input
              type="text"
              inputMode="numeric"
              aria-label={`${item.product.name} 數量`}
              value={displayQty}
              onFocus={() => setDraftQty(String(item.quantity))}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === "" || /^\d+$/.test(raw)) {
                  setDraftQty(raw);
                }
              }}
              onBlur={commitDraft}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.currentTarget.blur();
                }
              }}
              className="input input-xs input-bordered join-item w-12 px-1 text-center font-semibold"
            />

            <button
              type="button"
              aria-label={`增加 ${item.product.name} 數量`}
              onClick={() => onUpdateQuantity(item.product.id, 1)}
              className="btn btn-xs join-item px-2"
            >
              +
            </button>
          </div>

          {[5, 10].map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => onUpdateQuantity(item.product.id, step)}
              aria-label={`增加 ${step} 件 ${item.product.name}`}
              className="btn btn-outline btn-xs"
            >
              +{step}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface CartSidebarProps {
  isOpen: boolean;
  items: CartItem[];
  totalQuantity: number;
  totalPrice: number;
  onClose: () => void;
  onUpdateQuantity: (productId: number, delta: number) => void;
  onSetQuantity: (productId: number, quantity: number) => void;
  onRequestRemove: (item: CartItem) => void;
  onRequestCheckout: () => void;
}

/**
 * Slide-over shopping cart sidebar with total quantity tracking,
 * multi-unit quantity editing, item removal confirmation, and checkout trigger.
 */
export function CartSidebar({
  isOpen,
  items,
  totalQuantity,
  totalPrice,
  onClose,
  onUpdateQuantity,
  onSetQuantity,
  onRequestRemove,
  onRequestCheckout,
}: CartSidebarProps) {
  const onEscapeClose = useEffectEvent(onClose);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onEscapeClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <div className="drawer drawer-end z-50">
      <input
        id="cart-drawer"
        type="checkbox"
        className="drawer-toggle"
        checked={isOpen}
        onChange={onClose}
        aria-hidden="true"
      />
      <div className="drawer-side">
        <label
          htmlFor="cart-drawer"
          aria-label="關閉購物車"
          className="drawer-overlay"
        />
        <aside
          aria-label="購物車側邊欄"
          aria-hidden={!isOpen}
          className="flex h-dvh w-full max-w-md flex-col bg-base-100 text-base-content shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-base-300 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-bold">購物車</h2>
              <span className="badge badge-secondary badge-soft badge-sm font-semibold">
                共 {totalQuantity} 件
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉購物車"
              className="btn btn-ghost btn-sm btn-circle text-lg"
            >
              ×
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                <span className="mb-3 text-4xl" aria-hidden="true">
                  🛒
                </span>
                <p className="text-base font-medium text-base-content/70">
                  購物車是空的
                </p>
                <p className="mt-1 text-sm text-base-content/50">
                  挑選喜歡的科技好物加入購物車吧！
                </p>
              </div>
            ) : (
              <div>
                {items.map((item) => (
                  <CartItemRow
                    key={item.product.id}
                    item={item}
                    onUpdateQuantity={onUpdateQuantity}
                    onSetQuantity={onSetQuantity}
                    onRequestRemove={onRequestRemove}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-base-300 bg-base-200 px-6 py-5">
            <div className="mb-1 flex items-center justify-between text-sm text-base-content/70">
              <span>商品總數量</span>
              <span className="font-semibold text-base-content">
                {totalQuantity} 件
              </span>
            </div>
            <div className="mb-4 flex items-center justify-between">
              <span className="text-base font-semibold">總計</span>
              <span className="text-2xl font-bold text-secondary">
                {formatPrice(totalPrice)}
              </span>
            </div>
            <button
              type="button"
              disabled={items.length === 0}
              onClick={onRequestCheckout}
              className="btn btn-secondary btn-block text-base font-bold"
            >
              結帳
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
