import type { Product } from "../types/shop";

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "無線藍牙耳機",
    price: 2999,
    image: "earphones.jpg",
    icon: "🎧",
    category: "音訊設備",
  },
  {
    id: 2,
    name: "智慧手錶",
    price: 8999,
    image: "smartwatch.jpg",
    icon: "⌚",
    category: "穿戴裝置",
  },
  {
    id: 3,
    name: "便攜式充電器",
    price: 1299,
    image: "powerbank.jpg",
    icon: "🔋",
    category: "充電配件",
  },
  {
    id: 4,
    name: "無線滑鼠",
    price: 899,
    image: "mouse.jpg",
    icon: "🖱️",
    category: "電腦周邊",
  },
  {
    id: 5,
    name: "機械鍵盤",
    price: 3999,
    image: "keyboard.jpg",
    icon: "⌨️",
    category: "電腦周邊",
  },
  {
    id: 6,
    name: "網路攝影機",
    price: 2199,
    image: "webcam.jpg",
    icon: "📷",
    category: "視訊設備",
  },
  {
    id: 7,
    name: "USB隨身碟",
    price: 599,
    image: "usb.jpg",
    icon: "💾",
    category: "儲存裝置",
  },
  {
    id: 8,
    name: "桌面擴音器",
    price: 1599,
    image: "speaker.jpg",
    icon: "🔊",
    category: "音訊設備",
  },
];

export function formatPrice(amount: number): string {
  return `NT$ ${amount.toLocaleString("zh-TW")}`;
}
