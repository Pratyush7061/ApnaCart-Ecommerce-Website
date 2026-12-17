import { Link } from "react-router-dom";
import type { CartItem, Product } from "../types";
import { FREE_SHIPPING_AT, SHIPPING_FEE, money } from "../utils/format";
import { QuantityControl } from "../components/QuantityControl";

export function CartPage({
  cart,
  updateQuantity,
  removeFromCart,
  products,
  productsLoading,
}: {
  cart: CartItem[];
  updateQuantity: (id: string, n: number) => void;
  removeFromCart: (id: string) => void;
  products: Product[];
  productsLoading: boolean;
}) {
  const items = cart
    .map((item) => ({
      ...item,
      product: products.find((p) => p.id === item.productId),
    }))
    .filter((item) => item.product) as (CartItem & {
    product: Product;
  })[];

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_AT ? 0 : SHIPPING_FEE;

  const remaining = Math.max(0, FREE_SHIPPING_AT - subtotal);

  if (productsLoading) {
    return <section className="page-width inner-page">Loading cart...</section>;
  }

  return (
    <section className="page-width inner-page">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Your selection</p>
          <h1>
            Shopping cart<span className="title-dot">.</span>
          </h1>
        </div>
        <Link to="/" className="text-link">
          Continue shopping ↗
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">✳</div>
          <h2>Your cart is taking a little break.</h2>
          <p>Find something useful and lovely for your home.</p>
          <Link to="/" className="button button-dark">
            Explore products
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            <div className="cart-table-head">
              <span>Product</span>
              <span>Quantity</span>
              <span>Total</span>
            </div>

            {items.map((item) => (
              <div className="cart-row" key={item.productId}>
                <Link
                  to={`/product/${item.product.id}`}
                  className="cart-product"
                >
                  <img src={item.product.image} alt={item.product.name} />
                  <span>
                    <small>{item.product.category}</small>
                    <strong>{item.product.name}</strong>
                    <small>{money(item.product.price)} each</small>
                  </span>
                </Link>

                <QuantityControl
                  quantity={item.quantity}
                  onChange={(n) => updateQuantity(item.productId, n)}
                />

                <div className="cart-line-total">
                  <strong>{money(item.product.price * item.quantity)}</strong>
                  <button
                    onClick={() => removeFromCart(item.productId)}
                    className="remove-link"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="summary-card">
            <p className="eyebrow">Order overview</p>
            <h2>Cart summary</h2>

            <div className="summary-line">
              <span>Subtotal</span>
              <strong>{money(subtotal)}</strong>
            </div>

            <div className="summary-line">
              <span>Shipping</span>
              <strong>{shipping === 0 ? "Free" : money(shipping)}</strong>
            </div>

            {remaining > 0 && (
              <div className="shipping-progress">
                <p>
                  Add <strong>{money(remaining)}</strong> more to get free
                  shipping.
                </p>
                <div>
                  <span
                    style={{
                      width: `${Math.min(
                        100,
                        (subtotal / FREE_SHIPPING_AT) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="summary-total">
              <span>Total</span>
              <strong>{money(subtotal + shipping)}</strong>
            </div>

            <Link to="/checkout" className="button button-dark button-full">
              Continue to checkout <span>↗</span>
            </Link>

            <p className="secure-note">
              ✳ Payment is not required for this demo order.
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}
