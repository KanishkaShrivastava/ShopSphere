import express from "express";

import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";

import { protect} from "../middleware/authMiddleware.js";
import { adminOnly} from "../middleware/roleMiddleware.js";

const router = express.Router();

// All order routes require authentication
router.use(protect);

// Admin routes
router.get("/admin/all", adminOnly, getAllOrders);
router.patch("/admin/:id/status", adminOnly, updateOrderStatus);

// Customer routes
router.post("/", createOrder);
router.get("/my-orders", getMyOrders);
router.get("/:id", getOrderById);

export default router;
