import { Link } from "react-router-dom";
import type { CartItem, Product } from "../types";
import { FREE_SHIPPING_AT, money } from "../utils/format";

export function CartSidebar({
  cart,
  products,
  updateQuantity,
  removeFromCart,
}: {
  cart: CartItem[];
  products: Product[];
  updateQuantity: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
}) {
  const items = cart
    .map((item) => ({
      ...item,
      product: products.find((p) => p.id === item.productId),
    }))
    .filter((item): item is CartItem & { product: Product } =>
      Boolean(item.product)
    );

  if (items.length === 0) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_AT - subtotal);

  return (
    <aside className="cart-rail" aria-label="Cart preview">
      <div className="cart-rail-header">
        <p className="cart-rail-label">Subtotal</p>
        <strong className="cart-rail-subtotal">{money(subtotal)}</strong>
        <p
          className={`cart-rail-shipping ${
            freeShippingRemaining === 0 ? "eligible" : ""
          }`}
        >
          {freeShippingRemaining === 0
            ? "Your order is eligible for FREE Delivery."
            : `Add ${money(freeShippingRemaining)} more for FREE Delivery.`}
        </p>
        <Link to="/cart" className="cart-rail-cta">
          Go to Cart
        </Link>
      </div>

      <div className="cart-rail-items">
        {items.map(({ product, quantity }) => (
          <div className="cart-rail-item" key={product.id}>
            <Link to={`/product/${product.id}`} className="cart-rail-thumb">
              <img src={product.image} alt={product.name} />
            </Link>
            <strong className="cart-rail-price">{money(product.price)}</strong>
            <div className="cart-rail-qty">
              <button
                type="button"
                aria-label={
                  quantity === 1
                    ? `Remove ${product.name}`
                    : `Decrease ${product.name}`
                }
                onClick={() =>
                  quantity === 1
                    ? removeFromCart(product.id)
                    : updateQuantity(product.id, quantity - 1)
                }
              >
                {quantity === 1 ? "🗑" : "−"}
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                aria-label={`Increase ${product.name}`}
                onClick={() => updateQuantity(product.id, quantity + 1)}
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
