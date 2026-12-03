"use client";

import { useState } from "react";
import { formatPrice } from "../data/products";
import type { Product } from "../types/shop";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, quantity: number) => void;
}

/**
 * Displays a single product card with an optional quantity selector
 * so users can add single or multiple units to the cart at once.
 */
export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [quantityInput, setQuantityInput] = useState("1");

  const parsedQty = Math.max(1, parseInt(quantityInput, 10) || 1);

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === "" || /^\d+$/.test(raw)) {
      setQuantityInput(raw);
    }
  };

  const handleBlur = () => {
    setQuantityInput(String(parsedQty));
  };

  const handleAdd = () => {
    onAddToCart(product, parsedQty);
    setQuantityInput("1");
  };

  return (
    <article className="card group justify-between border border-base-300 bg-base-100 shadow-sm transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <figure className="relative mx-4 mt-4 flex h-44 items-center justify-center rounded-box bg-base-200 text-5xl transition-colors group-hover:bg-base-200/70">
        <span role="img" aria-label={product.name}>
          {product.icon}
        </span>
        <span className="badge badge-sm absolute top-2 left-2 bg-base-100/90 font-medium text-base-content/75 shadow-xs">
          {product.category}
        </span>
      </figure>

      <div className="card-body justify-between gap-4 p-4 pt-3">
        <div>
          <h2 className="card-title text-lg font-bold">{product.name}</h2>
          <p className="mt-1 text-xl font-bold text-secondary">
            {formatPrice(product.price)}
          </p>
        </div>

        <div className="card-actions flex-nowrap items-center gap-2">
          <div className="join">
            <button
              type="button"
              aria-label={`減少 ${product.name} 數量`}
              onClick={() => setQuantityInput(String(Math.max(1, parsedQty - 1)))}
              className="btn btn-sm join-item px-2.5"
            >
              -
            </button>
            <input
              type="text"
              inputMode="numeric"
              aria-label={`${product.name} 加入數量`}
              value={quantityInput}
              onChange={handleQuantityChange}
              onBlur={handleBlur}
              className="input input-sm input-bordered join-item w-11 px-1 text-center font-semibold"
            />
            <button
              type="button"
              aria-label={`增加 ${product.name} 數量`}
              onClick={() => setQuantityInput(String(parsedQty + 1))}
              className="btn btn-sm join-item px-2.5"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="btn btn-primary btn-sm flex-1 font-semibold"
          >
            加入購物車
          </button>
        </div>
      </div>
    </article>
  );
}
