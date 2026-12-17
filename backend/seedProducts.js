
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Product from "./models/Product.js";

dotenv.config();

const products = [
  {
    id: "classic-cotton-tshirt",
    name: "Classic Cotton T-Shirt",
    category: "Clothes",
    price: 799,
    description: "A comfortable everyday cotton T-shirt with a clean fit, soft feel, and versatile style.",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85",
    tag: "Bestseller",
    stock: 20,
  },
  {
    id: "everyday-hoodie",
    name: "Everyday Hoodie",
    category: "Clothes",
    price: 1499,
    description: "A relaxed-fit hoodie made for cool evenings and everyday comfort, with a soft interior and an easy-to-style silhouette.",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85",
    tag: "New",
    stock: 20,
  },
  {
    id: "denim-jacket",
    name: "Classic Denim Jacket",
    category: "Clothes",
    price: 2299,
    description: "A timeless denim jacket with a versatile shape that layers easily over tees, shirts, and casual outfits.",
    image: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1000&q=85",
    tag: "",
    stock: 20,
  },
  {
    id: "wireless-headphones",
    name: "Wireless Headphones",
    category: "Electronics",
    price: 2499,
    description: "Comfortable over-ear wireless headphones for everyday music and podcast listening.",
    image: "https://images.unsplash.com/photo-1509057199576-632a47484ece?auto=format&fit=crop&w=1000&q=85",
    tag: "Popular",
    stock: 20,
  },
  {
    id: "smartwatch",
    name: "Everyday Smartwatch",
    category: "Electronics",
    price: 3199,
    description: "A modern smartwatch concept with a clear display and lightweight design.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85",
    tag: "",
    stock: 20,
  },
  {
    id: "bluetooth-speaker",
    name: "Portable Bluetooth Speaker",
    category: "Electronics",
    price: 1799,
    description: "A compact portable speaker for listening at home or on the go.",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1000&q=85",
    tag: "",
    stock: 20,
  },
  {
    id: "nova-smartphone",
    name: "Nova X5 Smartphone",
    category: "Mobile Phones",
    price: 14999,
    description: "A sample mid-range smartphone listing for everyday browsing, photos, apps, and entertainment.",
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1000&q=85",
    tag: "Featured",
    stock: 20,
  },
  {
    id: "pro-smartphone",
    name: "Pro Max Smartphone",
    category: "Mobile Phones",
    price: 24999,
    description: "A premium-style smartphone concept with a refined finish and immersive display.",
    image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=1000&q=85",
    tag: "",
    stock: 20,
  },
  {
    id: "budget-smartphone",
    name: "Lite 5G Smartphone",
    category: "Mobile Phones",
    price: 10999,
    description: "An affordable sample 5G smartphone listing for everyday calling, messaging, and streaming.",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=85",
    tag: "",
    stock: 20,
  },
  {
    id: "phone-case",
    name: "Protective Phone Case",
    category: "Accessories",
    price: 399,
    description: "A slim protective phone case with a comfortable grip and minimal everyday look.",
    image: "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?auto=format&fit=crop&w=1000&q=85",
    tag: "",
    stock: 20,
  },
  {
    id: "power-bank",
    name: "20,000mAh Power Bank",
    category: "Accessories",
    price: 1299,
    description: "A portable power bank concept for keeping compatible devices charged while travelling.",
    image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=1000&q=85",
    tag: "",
    stock: 20,
  },
  {
    id: "wireless-mouse",
    name: "Wireless Mouse",
    category: "Accessories",
    price: 699,
    description: "A compact wireless mouse with a comfortable shape for everyday laptop and desktop use.",
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=1000&q=85",
    tag: "",
    stock: 20,
  },
];

const seedProducts = async () => {
  try {
    await connectDB();

    for (const product of products) {
      await Product.updateOne(
        { id: product.id },
        { $setOnInsert: product },
        { upsert: true }
      );
    }

    console.log(`Successfully seeded ${products.length} products.`);
    console.log("Existing products were preserved.");

  } catch (error) {
    console.error("Product seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedProducts();
