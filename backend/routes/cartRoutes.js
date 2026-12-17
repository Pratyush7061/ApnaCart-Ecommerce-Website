
import express from "express";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
} from "../controllers/cartController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All cart routes require login
router.use(protect);

// Get logged-in user's cart
router.get("/", getCart);

// Add product to cart
router.post("/", addToCart);

// Update product quantity
router.put("/:productId", updateCartItem);

// Remove product from cart
router.delete("/:productId", removeFromCart);

export default router;
