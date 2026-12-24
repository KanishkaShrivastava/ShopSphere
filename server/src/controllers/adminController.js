import User from "../models/User.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

import {
  getCache,
  setCache,
  getCacheVersion,
  invalidateCache,
} from "../utils/cache.js";

// DASHBOARD
export const getDashboard = async (req, res, next) => {
  try {
    const userVersion = await getCacheVersion("users");
    const productVersion = await getCacheVersion("products");
    const orderVersion = await getCacheVersion("orders");

    const cacheKey =
      `admin:dashboard:u${userVersion}:p${productVersion}:o${orderVersion}`;

    const cached = await getCache(cacheKey);

    if (cached) {
      return res.status(200).json(cached);
    }

    const [users, products, orders] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
    ]);

    const data = {
      success: true,
      data: {
        totalUsers: users,
        totalProducts: products,
        totalOrders: orders,
      },
    };

    await setCache(cacheKey, data, 60);

    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

// GET ALL USERS
export const getAllUsers = async (req, res, next) => {
  try {
    const version = await getCacheVersion("users");

    const cacheKey = `admin:users:v${version}`;

    const cached = await getCache(cacheKey);

    if (cached) {
      return res.status(200).json(cached);
    }

    const users = await User.find()
      .select("-password -refreshToken -refreshTokens")
      .lean();

    const data = {
      success: true,
      count: users.length,
      data: users,
    };

    await setCache(cacheKey, data, 60);

    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

// DELETE USER
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot delete an admin account",
      });
    }

    await user.deleteOne();

    await invalidateCache("users");

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL ORDERS
export const getAllOrders = async (req, res, next) => {
  try {
    const version = await getCacheVersion("orders");

    const cacheKey = `admin:orders:v${version}`;

    const cached = await getCache(cacheKey);

    if (cached) {
      return res.status(200).json(cached);
    }

    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .lean();

    const data = {
      success: true,
      count: orders.length,
      data: orders,
    };

    await setCache(cacheKey, data, 60);

    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

// UPDATE ORDER STATUS
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    await invalidateCache("orders");

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};