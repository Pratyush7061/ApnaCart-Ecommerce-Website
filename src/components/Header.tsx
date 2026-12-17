import { Link } from "react-router-dom";

export function Header({ cartCount }: { cartCount: number }) {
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
              <circle cx="9.5" cy="19.5" r="1.5" fill="currentColor" stroke="none" />
              <circle cx="17.5" cy="19.5" r="1.5" fill="currentColor" stroke="none" />
            </svg>
            <span className="cart-label">Cart</span>
            <span className="cart-count">{cartCount}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
