import { Link, useParams } from "react-router-dom";
import type { Order } from "../types";
import { money } from "../utils/format";

export function OrderPage({ orders }: { orders: Order[] }) {
  const { id } = useParams();
  const order = orders.find((item) => item.id === id);

  if (!order) {
    return (
      <section className="page-width inner-page">
        <div className="empty-state">
          <div className="success-mark">?</div>
          <h2>We couldn't find that order.</h2>
          <p>It may have been placed in a different browser.</p>
          <Link to="/" className="button button-dark">
            Back to shop
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page-width order-page">
      <div className="order-success">
        <div className="success-mark">✓</div>
        <p className="eyebrow">Order successfully placed</p>
        <h1>
          Thank you.
          <br />
          <em>It's on its way.</em>
        </h1>
        <p>
          Your order has been recorded. This is a demo checkout, so no payment
          was collected.
        </p>

        <div className="order-number">
          <span>Order reference</span>
          <strong>{order.id}</strong>
        </div>
      </div>

      <div className="order-details">
        <div>
          <p className="eyebrow">01 / Order details</p>
          <h2>Your items</h2>

          {order.items.map((item) => (
            <div className="order-item" key={item.product.id}>
              <img src={item.product.image} alt={item.product.name} />
              <div>
                <strong>{item.product.name}</strong>
                <small>Quantity: {item.quantity}</small>
              </div>
              <strong>{money(item.product.price * item.quantity)}</strong>
            </div>
          ))}

          <div className="summary-line">
            <span>Subtotal</span>
            <strong>{money(order.subtotal)}</strong>
          </div>

          <div className="summary-line">
            <span>Shipping</span>
            <strong>
              {order.shipping === 0 ? "Free" : money(order.shipping)}
            </strong>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <strong>{money(order.total)}</strong>
          </div>
        </div>

        <div className="delivery-card">
          <p className="eyebrow">02 / Delivering to</p>
          <h2>{order.customer.name}</h2>
          <p>
            {order.customer.address}
            <br />
            {order.customer.city}, {order.customer.state}{" "}
            {order.customer.postalCode}
          </p>
          <p>
            {order.customer.email}
            <br />
            {order.customer.phone}
          </p>
          {order.customer.notes && (
            <p className="delivery-notes">“{order.customer.notes}”</p>
          )}
        </div>
      </div>

      <div className="order-actions">
        <Link to="/" className="button button-dark">
          Continue exploring <span>↗</span>
        </Link>
        <span>
          Order placed {new Date(order.createdAt).toLocaleDateString()}
        </span>
      </div>
    </section>
  );
}
