"use client";

import type { ToastMessage } from "../types/shop";

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const VARIANT_STYLES: Record<ToastMessage["variant"], string> = {
  success: "alert-success",
  info: "alert-info",
  warning: "alert-warning",
};

const VARIANT_ICON: Record<ToastMessage["variant"], string> = {
  success: "✓",
  info: "ℹ",
  warning: "!",
};

/**
 * Renders floating toast notifications for cart actions.
 */
export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="通知訊息"
      className="toast toast-end toast-bottom z-[70] max-w-sm"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`alert ${VARIANT_STYLES[toast.variant]} items-start shadow-lg`}
        >
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-base-100/80 text-xs font-bold text-base-content">
            {VARIANT_ICON[toast.variant]}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-xs opacity-85">{toast.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="關閉通知"
            className="btn btn-ghost btn-xs btn-circle shrink-0"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
