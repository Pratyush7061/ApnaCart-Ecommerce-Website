import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { CartItem, Customer, Order, Product } from "../types";
import { FREE_SHIPPING_AT, SHIPPING_FEE, money } from "../utils/format";
import { Field } from "../components/Field";

const emptyCustomer: Customer = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  notes: "",
};

export function CheckoutPage({
  cart,
  clearCart,
  setOrders,
  products,
  productsLoading,
}: {
  cart: CartItem[];
  clearCart: () => void;
  setOrders: (fn: (current: Order[]) => Order[]) => void;
  products: Product[];
  productsLoading: boolean;
}) {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState<Customer>(emptyCustomer);
  const [errors, setErrors] = useState<
    Partial<Record<keyof Customer, string>>
  >({});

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

  const total = subtotal + shipping;

  useEffect(() => {
  if (!productsLoading && cart.length === 0) {
    navigate("/cart", { replace: true });
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [productsLoading, navigate]);


  const updateField = (field: keyof Customer, value: string) => {
    setCustomer((current) => ({ ...current, [field]: value }));
  };

  const validate = () => {
    const next: Partial<Record<keyof Customer, string>> = {};

    if (customer.name.trim().length < 2) {
      next.name = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      next.email = "Enter a valid email address.";
    }
    if (!/^[0-9+\-\s()]{7,18}$/.test(customer.phone)) {
      next.phone = "Enter a valid phone number.";
    }
    if (customer.address.trim().length < 5) {
      next.address = "Enter your street address.";
    }
    if (!customer.city.trim()) {
      next.city = "Enter your city.";
    }
    if (!customer.state.trim()) {
      next.state = "Enter your state.";
    }
    if (!/^[A-Za-z0-9 -]{3,10}$/.test(customer.postalCode.trim())) {
      next.postalCode = "Enter a valid postal / ZIP code.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const placeOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validate()) return;

    const orderId = `HG-${Math.random()
      .toString(36)
      .slice(2, 8)
      .toUpperCase()}`;

    const order: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      items: items.map((item) => ({
        product: item.product,
        quantity: item.quantity,
      })),
      customer,
      subtotal,
      shipping,
      total,
    };

    setOrders((current) => [order, ...current]);
    clearCart();
    navigate(`/order/${orderId}`);
  };

  if (productsLoading) {
    return (
      <section className="page-width inner-page">Loading checkout...</section>
    );
  }

  return (
    <section className="page-width inner-page">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">Almost home</p>
          <h1>
            Checkout<span className="title-dot">.</span>
          </h1>
        </div>
        <Link to="/cart" className="text-link">
          ← Back to cart
        </Link>
      </div>

      <form className="checkout-layout" onSubmit={placeOrder} noValidate>
        <div className="checkout-form">
          <div className="form-section">
            <p className="eyebrow">01 / Your details</p>
            <h2>Who are we sending it to?</h2>

            <div className="form-grid">
              <Field
                label="Full name"
                value={customer.name}
                error={errors.name}
                onChange={(v) => updateField("name", v)}
                placeholder="Your full name"
              />
              <Field
                label="Email address"
                type="email"
                value={customer.email}
                error={errors.email}
                onChange={(v) => updateField("email", v)}
                placeholder="you@example.com"
              />
              <Field
                label="Phone number"
                value={customer.phone}
                error={errors.phone}
                onChange={(v) => updateField("phone", v)}
                placeholder="9876543210"
              />

              <div className="field full">
                <label htmlFor="address">Street address</label>
                <input
                  id="address"
                  value={customer.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  placeholder="Your street address"
                />
                {errors.address && (
                  <small className="error">{errors.address}</small>
                )}
              </div>

              <Field
                label="City"
                value={customer.city}
                error={errors.city}
                onChange={(v) => updateField("city", v)}
                placeholder="Your city"
              />
              <Field
                label="State"
                value={customer.state}
                error={errors.state}
                onChange={(v) => updateField("state", v)}
                placeholder="Your state"
              />
              <Field
                label="Postal code"
                value={customer.postalCode}
                error={errors.postalCode}
                onChange={(v) => updateField("postalCode", v)}
                placeholder="Postal code"
              />

              <div className="field full">
                <label htmlFor="notes">
                  Delivery notes <span>(optional)</span>
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  value={customer.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  placeholder="Anything we should know?"
                />
              </div>
            </div>
          </div>

          <div className="form-section payment-disclaimer">
            <span>✳</span>
            <div>
              <strong>Just one last step.</strong>
              <p>
                This assessment does not require payment integration. Placing
                your order records the details and displays a confirmation.
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="button button-dark button-full mobile-submit"
          >
            Place order <span>↗</span>
          </button>
        </div>

        <aside className="summary-card checkout-summary">
          <p className="eyebrow">Your order</p>
          <h2>Order summary</h2>

          {items.map((item) => (
            <div className="checkout-item" key={item.productId}>
              <img src={item.product.image} alt={item.product.name} />
              <div>
                <strong>{item.product.name}</strong>
                <small>
                  Qty {item.quantity} · {money(item.product.price)}
                </small>
              </div>
              <strong>{money(item.product.price * item.quantity)}</strong>
            </div>
          ))}

          <div className="summary-line">
            <span>Subtotal</span>
            <strong>{money(subtotal)}</strong>
          </div>

          <div className="summary-line">
            <span>Shipping</span>
            <strong>{shipping === 0 ? "Free" : money(shipping)}</strong>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <strong>{money(total)}</strong>
          </div>

          <button
            type="submit"
            className="button button-dark button-full desktop-submit"
          >
            Place order <span>↗</span>
          </button>

          <p className="secure-note">
            By placing this order, you agree to our demo checkout experience.
          </p>
        </aside>
      </form>
    </section>
  );
}
