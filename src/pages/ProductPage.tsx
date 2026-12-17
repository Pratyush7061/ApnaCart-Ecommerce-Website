import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Product } from "../types";
import { money } from "../utils/format";
import { QuantityControl } from "../components/QuantityControl";
import { NotFound } from "./NotFound";

export function ProductPage({
  addToCart,
  products,
  productsLoading,
  productsError,
}: {
  addToCart: (id: string, qty?: number) => void;
  products: Product[];
  productsLoading: boolean;
  productsError: string;
}) {
  const { id } = useParams();
  const product = products.find((p) => p.id === id);

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (productsLoading) {
    return (
      <section className="page-width inner-page">Loading product...</section>
    );
  }

  if (productsError) {
    return <section className="page-width inner-page">{productsError}</section>;
  }

  if (!product) return <NotFound />;

  return (
    <section className="page-width detail-page">
      <div className="breadcrumbs">
        <Link to="/">Shop</Link>
        <span>/</span>
        <Link to={`/?category=${encodeURIComponent(product.category)}#shop`}>
          {product.category}
        </Link>
        <span>/</span>
        <Link
          to={`/product/${product.id}`}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          {product.name}
        </Link>
      </div>

      <div className="detail-layout">
        <div className="detail-image">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="detail-info">
          <p className="eyebrow">{product.category} / APNACART</p>
          <h1>{product.name}</h1>
          <p className="detail-price">{money(product.price)}</p>
          <p className="detail-description">{product.description}</p>

          <div className="detail-rule" />

          <p className="eyebrow">Quantity</p>
          <QuantityControl
            quantity={quantity}
            onChange={(n) => {
              setQuantity(n);
              setAdded(false);
            }}
          />

          <button
            className="button button-dark add-large"
            onClick={() => {
              addToCart(product.id, quantity);
              setAdded(true);
              window.setTimeout(() => setAdded(false), 1000);
            }}
          >
            {added ? "Added to cart ✓" : "Add to cart"} <span>↗</span>
          </button>

          <p className="shipping-note">
            Complimentary shipping on orders over ₹4,999.
          </p>

          <div className="detail-rule" />

          <div className="detail-perk">
            <span>✳</span>
            <div>
              <strong>Thoughtful by design</strong>
              <p>Considered materials, made for everyday use.</p>
            </div>
          </div>

          <div className="detail-perk">
            <span>↗</span>
            <div>
              <strong>Simple, secure checkout</strong>
              <p>No payment is collected in this demo.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
