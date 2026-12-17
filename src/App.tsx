import { useEffect, useState, type FormEvent } from "react";
import {
  Link,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { getProducts } from "./api";
import type { CartItem, Customer, Order, Product } from "./types";

const CART_KEY = "hg-cart";
const ORDERS_KEY = "hg-orders";
const SHIPPING_FEE = 99;
const FREE_SHIPPING_AT = 4999;

const money = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

function readCart(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]") as CartItem[];
  } catch {
    return [];
  }
}

function readOrders(): Order[] {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]") as Order[];
  } catch {
    return [];
  }
}

function App() {
  const location = useLocation();
  const [cart, setCart] = useState<CartItem[]>(readCart);
  const [orders, setOrders] = useState<Order[]>(readOrders);

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    let active = true;

    getProducts()
      .then((data) => {
        if (active) {
          setProducts(data.products);
        }
      })
      .catch((error) => {
        if (active) {
          setProductsError(error.message || "Unable to load products.");
        }
      })
      .finally(() => {
        if (active) {
          setProductsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const addToCart = (productId: string, quantity = 1) => {
    setCart((current) => {
      const found = current.find((item) => item.productId === productId);

      return found
        ? current.map((item) =>
            item.productId === productId
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        : [...current, { productId, quantity }];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    setCart((current) =>
      quantity <= 0
        ? current.filter((item) => item.productId !== productId)
        : current.map((item) =>
            item.productId === productId
              ? { ...item, quantity: Math.min(99, quantity) }
              : item
          )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((current) =>
      current.filter((item) => item.productId !== productId)
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const hideSidebar =
    productsLoading ||
    cart.length === 0 ||
    location.pathname.startsWith("/cart") ||
    location.pathname.startsWith("/checkout") ||
    location.pathname.startsWith("/order");

  return (
    <div className={`app-shell ${hideSidebar ? "" : "has-cart-rail"}`}>
      <div className="app-main-column">
        <Header cartCount={cartCount} />

        <main>
          <Routes>
            <Route
              path="/"
              element={
                <Shop
                  addToCart={addToCart}
                  products={products}
                  productsLoading={productsLoading}
                  productsError={productsError}
                />
              }
            />

            <Route
              path="/product/:id"
              element={
                <ProductPage
                  addToCart={addToCart}
                  products={products}
                  productsLoading={productsLoading}
                  productsError={productsError}
                />
              }
            />

            <Route
              path="/cart"
              element={
                <CartPage
                  cart={cart}
                  updateQuantity={updateQuantity}
                  removeFromCart={removeFromCart}
                  products={products}
                  productsLoading={productsLoading}
                />
              }
            />

            <Route
              path="/checkout"
              element={
                <CheckoutPage
                  cart={cart}
                  clearCart={clearCart}
                  setOrders={setOrders}
                  products={products}
                  productsLoading={productsLoading}
                />
              }
            />

            <Route path="/order/:id" element={<OrderPage orders={orders} />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <Footer />
      </div>

      {!hideSidebar && (
        <CartSidebar
          cart={cart}
          products={products}
          updateQuantity={updateQuantity}
          removeFromCart={removeFromCart}
        />
      )}
    </div>
  );
}

function Header({ cartCount }: { cartCount: number }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">A</span>
          <span>ApnaCart</span>
        </Link>

        <nav>
          <Link to="/">Shop</Link>
          <a href="/#story">Our story</a>
          <Link
            to="/cart"
            className="cart-link"
            aria-label={`Cart, ${cartCount} items`}
          >
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 4h2.5l2.2 10.5a2 2 0 0 0 2 1.5h8.8a2 2 0 0 0 2-1.6L21 7H6" />
              <circle
                cx="9.5"
                cy="19.5"
                r="1.5"
                fill="currentColor"
                stroke="none"
              />
              <circle
                cx="17.5"
                cy="19.5"
                r="1.5"
                fill="currentColor"
                stroke="none"
              />
            </svg>
            <span className="cart-label">Cart</span>
            <span className="cart-count">{cartCount}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <span className="brand footer-brand">ApnaCart</span>
        <span>Everyday essentials, all in one place.</span>
        <span>© 2026 ApnaCart</span>
      </div>
    </footer>
  );
}

function CartSidebar({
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

function ProductCard({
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

function Shop({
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

function ProductPage({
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

function QuantityControl({
  quantity,
  onChange,
}: {
  quantity: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="quantity-control">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, quantity - 1))}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span>{quantity}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(99, quantity + 1))}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}

function CartPage({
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

function CheckoutPage({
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

function Field({
  label,
  value,
  error,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
}) {
  const id = label.toLowerCase().replace(/[^a-z]+/g, "-");

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {error && <small className="error">{error}</small>}
    </div>
  );
}

function OrderPage({ orders }: { orders: Order[] }) {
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

function NotFound() {
  return (
    <section className="page-width inner-page">
      <div className="empty-state">
        <div className="empty-icon">404</div>
        <h2>This page wandered off.</h2>
        <p>Let's get you back to the good things.</p>
        <Link to="/" className="button button-dark">
          Back to shop
        </Link>
      </div>
    </section>
  );
}

export default App;
