
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// PLACE ORDER / CHECKOUT
export const createOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      name,
      email,
      phone,
      address,
      city,
      state,
      postalCode,
      notes = "",
    } = req.body;

    // Validate shipping details
    if (
      !name ||
      !email ||
      !phone ||
      !address ||
      !city ||
      !state ||
      !postalCode
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required shipping details",
      });
    }

    let createdOrder;

    await session.withTransaction(async () => {
      const cart = await Cart.findOne({
        user: req.user._id,
      }).session(session);

      if (!cart || cart.items.length === 0) {
        const error = new Error("Your cart is empty");
        error.statusCode = 400;
        throw error;
      }

      const orderItems = [];
      let subtotal = 0;

      // Verify products and calculate prices from database
      for (const item of cart.items) {
        const product = await Product.findOne({
          id: item.productId,
          isActive: true,
        }).session(session);

        if (!product) {
          const error = new Error(
            `Product ${item.productId} is unavailable`
          );
          error.statusCode = 400;
          throw error;
        }

        if (product.stock < item.quantity) {
          const error = new Error(
            `Insufficient stock for ${product.name}. Available: ${product.stock}`
          );
          error.statusCode = 400;
          throw error;
        }

        orderItems.push({
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: item.quantity,
        });

        subtotal += product.price * item.quantity;
      }

      // Shipping is free for now
      const shippingCost = 0;
      const totalAmount = subtotal + shippingCost;

      // Reduce inventory safely
      for (const item of orderItems) {
        const result = await Product.updateOne(
          {
            id: item.productId,
            isActive: true,
            stock: { $gte: item.quantity },
          },
          {
            $inc: { stock: -item.quantity },
          },
          { session }
        );

        if (result.modifiedCount !== 1) {
          const error = new Error(
            `Stock changed for ${item.name}. Please try again.`
          );
          error.statusCode = 409;
          throw error;
        }
      }

      // Create order
      const orders = await Order.create(
        [
          {
            user: req.user._id,
            orderItems,
            shippingAddress: {
              name,
              email,
              phone,
              address,
              city,
              state,
              postalCode,
              notes,
            },
            subtotal,
            shippingCost,
            totalAmount,
            paymentMethod: "COD",
            paymentStatus: "Pending",
            orderStatus: "Placed",
          },
        ],
        { session }
      );

      createdOrder = orders[0];

      // Clear cart only after successful order creation
      cart.items = [];
      await cart.save({ session });
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: createdOrder,
    });
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to place order",
    });
  } finally {
    await session.endSession();
  }
};

// GET LOGGED-IN USER'S ORDER HISTORY
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("GET ORDERS ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders",
    });
  }
};

// GET ONE ORDER BY ID
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("GET ORDER ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order",
    });
  }
};
