import { ShopClient } from "./components/ShopClient";
import { PRODUCTS } from "./data/products";

export default function Home() {
  return <ShopClient initialProducts={PRODUCTS} />;
}
