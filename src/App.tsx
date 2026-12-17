import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { getProducts } from "./api";
import type { CartItem, Order, Product } from "./types";
import { CART_KEY, ORDERS_KEY, readCart, readOrders } from "./utils/format";

import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { CartSidebar } from "./components/CartSidebar";

import { Shop } from "./pages/Shop";
import { ProductPage } from "./pages/ProductPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { OrderPage } from "./pages/OrderPage";
import { NotFound } from "./pages/NotFound";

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
        if (active) setProducts(data.products);
      })
      .catch((error) => {
        if (active) setProductsError(error.message || "Unable to load products.");
      })
      .finally(() => {
        if (active) setProductsLoading(false);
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

export default App;
