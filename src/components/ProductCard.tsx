import { useState } from "react";
import { Link } from "react-router-dom";
import type { Product } from "../types";
import { money } from "../utils/format";

export function ProductCard({
  product,
  addToCart,
}: {
  product: Product;
  addToCart: (id: string, qty?: number) => void;
}) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    addToCart(product.id);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 900);
  };

  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-image-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.tag && <span className="product-tag">{product.tag}</span>}
      </Link>

      <div className="product-card-info">
        <div>
          <p className="eyebrow">{product.category}</p>
          <Link to={`/product/${product.id}`} className="product-name">
            {product.name}
          </Link>
        </div>

        <div className="product-card-bottom">
          <strong>{money(product.price)}</strong>
          <button
            type="button"
            className={`icon-add ${justAdded ? "added" : ""}`}
            aria-label={`Add ${product.name} to cart`}
            onClick={handleAdd}
          >
            {justAdded ? "✓" : "+"}
          </button>
        </div>
      </div>
    </article>
  );
}
