export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  icon: string;
  category: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type ToastVariant = "success" | "info" | "warning";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

export type DialogState =
  | { type: "none" }
  | { type: "remove"; item: CartItem }
  | { type: "checkout" };
