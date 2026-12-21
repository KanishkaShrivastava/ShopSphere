import express from "express";
import upload from "../middleware/uploadMiddleware.js";

import {
    getProducts,
    getProductById,
    createProduct,
    uploadProductImages,
    replaceProductImages,
    getAdminProducts,
    updateProduct,
    deleteProduct
} from "../controllers/productController.js";

import {protect} from "../middleware/authMiddleware.js";
import {adminOnly} from "../middleware/roleMiddleware.js";

const router = express.Router();

// ADMIN ROUTES
router.get("/admin", protect, adminOnly, getAdminProducts);

// PUBLIC ROUTES
router.get("/", getProducts);
router.get("/:id", getProductById);

router.post(
    "/",
    protect,
    adminOnly,
    upload.array("images", 5),
    createProduct
);

router.post(
    "/:sku/images",
    protect,
    adminOnly,
    upload.array("images", 5),
    uploadProductImages
);

router.put(
    "/:sku/images",
    protect,
    adminOnly,
    upload.array("images", 5),
    replaceProductImages
);

router.put(
    "/:id",
    protect,
    adminOnly,
    updateProduct
);

router.delete(
    "/:id",
    protect,
    adminOnly,
    deleteProduct
);

export default router;