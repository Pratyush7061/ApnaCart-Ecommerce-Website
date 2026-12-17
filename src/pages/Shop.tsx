import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import type { Product } from "../types";
import { ProductCard } from "../components/ProductCard";

export function Shop({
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
  const location = useLocation();
  const urlCategory = new URLSearchParams(location.search).get("category");
  const [category, setCategory] = useState(urlCategory || "All");

  useEffect(() => {
    setCategory(urlCategory || "All");
    if (urlCategory) {
      document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [urlCategory]);

  const categories = [
    "All",
    ...Array.from(new Set(products.map((p) => p.category))),
  ];

  const filtered =
    category === "All"
      ? products
      : products.filter((p) => p.category === category);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow light">
            Everyday essentials, all in one place
          </p>
          <h1>
            Find your
            <br />
            <em>everyday favourites.</em>
          </h1>
          <p>
            Explore fashion, smartphones, electronics, and accessories at great
            sample prices.
          </p>
          <a href="#shop" className="button button-light">
            Explore products <span>↗</span>
          </a>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=90"
            alt="Warm, calm living room interior"
          />
        </div>

        <div className="hero-index">
          01 <span>/</span> 03
        </div>
      </section>

      <section className="shop-section page-width" id="shop">
        <div className="section-heading">
          <div>
            <p className="eyebrow">The collection</p>
            <h2>Shop by category.</h2>
          </div>
          <p className="section-note">
            Fashion, tech, and accessories.
            <br />
            Something for every day.
          </p>
        </div>

        {productsLoading ? (
          <p className="empty-state">Loading products...</p>
        ) : productsError ? (
          <p className="empty-state">{productsError}</p>
        ) : (
          <>
            <div className="filter-row">
              {categories.map((item) => (
                <button
                  key={item}
                  onClick={() => setCategory(item)}
                  className={`filter-chip ${
                    category === item ? "active" : ""
                  }`}
                >
                  {item}
                </button>
              ))}
              <span className="product-count">{filtered.length} products</span>
            </div>

            <div className="product-grid">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  addToCart={addToCart}
                />
              ))}
            </div>
          </>
        )}
      </section>

      <section className="story-band" id="story">
        <div className="story-image">
          <img
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85"
            alt="Natural materials and warm home styling"
          />
        </div>

        <div className="story-copy">
          <p className="eyebrow light">Why shop with us</p>
          <h2>
            Everything you need.
            <br />
            <em>In one store.</em>
          </h2>
          <p>
            From everyday clothing to mobile phones and useful electronics,
            discover a mix of products for work, life, and everything in
            between.
          </p>
          <a href="#shop" className="text-link">
            Explore products ↗
          </a>
        </div>
      </section>
    </>
  );
}
