import express from "express";

import {
  getDashboard,
  getAllUsers,
  deleteUser,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/adminController.js";

import { protect } from "../middleware/authMiddleware.js";

import { adminOnly } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Apply authentication and authorization
// to every admin route

router.use(protect);
router.use(adminOnly);

// Dashboard
router.get("/dashboard", getDashboard);

// User Management
router.get("/users", protect, adminOnly, getAllUsers);
router.delete("/users/:id", deleteUser);

// Order Management
router.get("/orders", getAllOrders);
router.patch("/orders/:id/status", updateOrderStatus);

export default router;