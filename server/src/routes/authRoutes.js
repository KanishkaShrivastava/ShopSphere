
import express from "express";

import {
  register,
  login,
  logout,
  getMe,
} from "../controllers/authController.js";

import { protect} from "../middleware/authMiddleware.js";
import { adminOnly} from "../middleware/roleMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);

// Protected route
router.get("/me", protect, getMe);


// BULK REGISTRATION 
import { bulkRegister } from "../controllers/authController.js";

router.post("/bulk-register", protect, adminOnly, bulkRegister);

export default router;
