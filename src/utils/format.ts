import type { CartItem, Order } from "../types";

export const CART_KEY = "hg-cart";
export const ORDERS_KEY = "hg-orders";
export const SHIPPING_FEE = 99;
export const FREE_SHIPPING_AT = 4999;

export const money = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export function readCart(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]") as CartItem[];
  } catch {
    return [];
  }
}

export function readOrders(): Order[] {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]") as Order[];
  } catch {
    return [];
  }
}
