export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image: string;
  tag?: string;
};

export type CartItem = { productId: string; quantity: number };

export type Customer = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  notes: string;
};

export type Order = {
  id: string;
  createdAt: string;
  items: { product: Product; quantity: number }[];
  customer: Customer;
  subtotal: number;
  shipping: number;
  total: number;
};