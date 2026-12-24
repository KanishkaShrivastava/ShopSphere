import mongoose from "mongoose";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// Redis imports
import {
  getCacheVersion,
  getCache,
  setCache,
  invalidateCache,
} from "../utils/cache.js";

// CREATE ORDER
export const createOrder = async (req, res) => {
  const { shippingAddress, paymentMethod = "cod" } = req.body;

  if (!["cod"].includes(paymentMethod)) {
    return res.status(400).json({
      success: false,
      message: "Currently, only Cash on Delivery is available.",
    });
  }

  const requiredFields = [
    "fullName",
    "phone",
    "addressLine",
    "city",
    "state",
    "postalCode",
    "country",
  ];

  if (
    !shippingAddress ||
    requiredFields.some(
      (field) =>
        typeof shippingAddress[field] !== "string" ||
        !shippingAddress[field].trim()
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a complete shipping address.",
    });
  }

  const session = await mongoose.startSession();

  try {
    let createdOrder;

    await session.withTransaction(async () => {
      const cart = await Cart.findOne({
        user: req.user._id,
      }).session(session);

      if (!cart || cart.items.length === 0) {
        throw new Error("Your cart is empty.");
      }

      const orderItems = [];
      let subtotal = 0;

      for (const cartItem of cart.items) {
        const product = await Product.findOneAndUpdate(
          {
            _id: cartItem.product,
            isActive: true,
            stock: { $gte: cartItem.quantity },
          },
          {
            $inc: { stock: -cartItem.quantity },
          },
          {
            new: true,
            session,
          }
        );

        if (!product) {
          throw new Error(
            "A product is unavailable or has insufficient stock. Please review your cart."
          );
        }

        subtotal += product.price * cartItem.quantity;

        orderItems.push({
          product: product._id,
          name: product.name,
          image: product.images?.[0] || "",
          quantity: cartItem.quantity,
          price: product.price,
        });
      }

      const shippingFee = subtotal >= 1000 ? 0 : 99;
      const totalAmount = subtotal + shippingFee;

      const orders = await Order.create(
        [
          {
            user: req.user._id,
            items: orderItems,
            shippingAddress,
            subtotal,
            shippingFee,
            totalAmount,
            paymentMethod,
            paymentStatus: "pending",
            orderStatus: "pending",
          },
        ],
        { session }
      );

      createdOrder = orders[0];

      cart.items = [];
      await cart.save({ session });
    });

    // Invalidate order and product caches after transaction
    await invalidateCache("orders");
    await invalidateCache("products");

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order: createdOrder,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Unable to place order.",
    });
  } finally {
    await session.endSession();
  }
};

// GET USER ORDERS
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user._id;

    const version = await getCacheVersion("orders");

    const cacheKey =
      version !== null
        ? `orders:v${version}:user:${userId}:all`
        : null;

    if (cacheKey) {
      const cached = await getCache(cacheKey);

      if (cached) {
        return res.status(200).json(cached);
      }
    }

    const orders = await Order.find({
      user: userId,
    }).sort({ createdAt: -1 });

    const result = {
      success: true,
      count: orders.length,
      orders,
    };

    // Cache for 5 minutes
    if (cacheKey) {
      await setCache(cacheKey, result, 300);
    }

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your orders.",
    });
  }
};

// GET SINGLE USER ORDER
export const getOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const userId = req.user._id;
    const { id } = req.params;

    const version = await getCacheVersion("orders");

    const cacheKey =
      version !== null
        ? `orders:v${version}:user:${userId}:detail:${id}`
        : null;

    if (cacheKey) {
      const cached = await getCache(cacheKey);

      if (cached) {
        return res.status(200).json(cached);
      }
    }

    const order = await Order.findOne({
      _id: id,
      user: userId,
    }).populate("items.product", "name images");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const result = {
      success: true,
      order,
    };

    // Cache for 5 minutes
    if (cacheKey) {
      await setCache(cacheKey, result, 300);
    }

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve order.",
    });
  }
};

// GET ALL ORDERS - ADMIN
export const getAllOrders = async (req, res) => {
  try {
    const version = await getCacheVersion("orders");

    const cacheKey =
      version !== null
        ? `orders:v${version}:admin:all`
        : null;

    if (cacheKey) {
      const cached = await getCache(cacheKey);

      if (cached) {
        return res.status(200).json(cached);
      }
    }

    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    const result = {
      success: true,
      count: orders.length,
      orders,
    };

    // Cache for 5 minutes
    if (cacheKey) {
      await setCache(cacheKey, result, 300);
    }

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve orders.",
    });
  }
};

// UPDATE ORDER STATUS - ADMIN
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (
      order.orderStatus === "delivered" ||
      order.orderStatus === "cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message: "This order can no longer be updated.",
      });
    }

    if (
      orderStatus === "delivered" &&
      order.paymentMethod === "cod"
    ) {
      order.paymentStatus = "paid";
    }

    if (orderStatus === "delivered") {
      order.deliveredAt = new Date();
    }

    order.orderStatus = orderStatus;

    await order.save();

    // Invalidate cached orders
    await invalidateCache("orders");

    return res.status(200).json({
      success: true,
      message: "Order status updated.",
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update order status.",
    });
  }
};