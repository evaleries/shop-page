"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { formatPrice } from "../data/products";
import type { CartItem, DialogState } from "../types/shop";

interface ConfirmDialogProps {
  dialog: DialogState;
  items: CartItem[];
  totalQuantity: number;
  totalPrice: number;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirmRemove: (productId: number) => void;
  onConfirmCheckout: () => void;
}

/**
 * Accessible native modal dialog for confirming item removal or order checkout.
 */
export function ConfirmDialog({
  dialog,
  items,
  totalQuantity,
  totalPrice,
  isSubmitting,
  onCancel,
  onConfirmRemove,
  onConfirmCheckout,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = dialog.type !== "none";

  const onBackdropClick = useEffectEvent(() => {
    if (!isSubmitting) {
      onCancel();
    }
  });

  useEffect(() => {
    const dialogNode = dialogRef.current;
    if (!dialogNode) return;

    if (isOpen && !dialogNode.open) {
      dialogNode.showModal();
    } else if (!isOpen && dialogNode.open) {
      dialogNode.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialogNode = dialogRef.current;
    if (!dialogNode) return;

    const handleClick = (e: MouseEvent) => {
      if (e.target === dialogNode) {
        onBackdropClick();
      }
    };

    dialogNode.addEventListener("click", handleClick);
    return () => dialogNode.removeEventListener("click", handleClick);
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!isSubmitting) {
          onCancel();
        }
      }}
      className="modal"
    >
      {dialog.type !== "none" && (
        <div className="modal-box">
          {dialog.type === "remove" ? (
            <>
              <h2 id="confirm-dialog-title" className="text-lg font-bold">
                確認移除商品
              </h2>
              <p className="mt-2 text-sm leading-6 text-base-content/75">
                確定要將{" "}
                <span className="font-semibold text-base-content">
                  「{dialog.item.product.name}」
                </span>{" "}
                （數量：{dialog.item.quantity} 件）從購物車移除嗎？
              </p>
              <div className="modal-action">
                <button
                  type="button"
                  onClick={onCancel}
                  className="btn btn-ghost btn-sm"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={() => onConfirmRemove(dialog.item.product.id)}
                  className="btn btn-error btn-sm"
                >
                  確認移除
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 id="confirm-dialog-title" className="text-lg font-bold">
                確認結帳
              </h2>
              <p className="mt-1 text-sm text-base-content/60">
                請確認以下訂單明細後送出結帳：
              </p>

              <div className="mt-4 max-h-56 space-y-2 overflow-y-auto rounded-box border border-base-300 bg-base-200 p-3">
                {items.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="truncate pr-2">
                      {item.product.name} × {item.quantity}
                    </span>
                    <span className="shrink-0 font-semibold">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-base-300 pt-3 text-sm">
                <span className="text-base-content/70">
                  商品總數：{totalQuantity} 件
                </span>
                <span className="text-lg font-bold text-secondary">
                  總計 {formatPrice(totalPrice)}
                </span>
              </div>

              <div className="modal-action">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onCancel}
                  className="btn btn-ghost btn-sm"
                >
                  取消
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onConfirmCheckout}
                  className="btn btn-primary btn-sm"
                >
                  {isSubmitting && (
                    <span className="loading loading-spinner loading-xs" />
                  )}
                  {isSubmitting ? "結帳處理中..." : "確認結帳"}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </dialog>
  );
}
