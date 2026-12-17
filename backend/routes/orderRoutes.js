
import express from "express";

import {
  createOrder,
  getMyOrders,
  getOrderById,
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All order routes require customer login
router.use(protect);

// Place a new order
router.post("/", createOrder);

// Get logged-in customer's order history
router.get("/myorders", getMyOrders);

// Get a specific order
router.get("/:id", getOrderById);

export default router;
