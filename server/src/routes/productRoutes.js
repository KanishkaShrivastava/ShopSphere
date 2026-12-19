import express from "express";

import upload from "../middleware/uploadMiddleware.js";

import {
    getProducts,
    getProductById,
    createProduct,
    uploadProductImages,
    replaceProductImages
} from "../controllers/productController.js";

import {
    getAdminProducts,
    updateProduct,
    deleteProduct
} from "../controllers/productController.js";

import {
    protect,
    adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// PUBLIC ROUTES
router.get("/", getProducts);
router.get("/admin", protect, adminOnly, getAdminProducts);
router.get("/:id", getProductById);

// ADMIN ROUTES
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

// ADMIN: GET ALL PRODUCTS INCLUDING INACTIVE
router.get(
    "/admin",
    protect,
    adminOnly,
    getAdminProducts
);

// PUBLIC ROUTES
router.get("/", getProducts);
router.get("/:id", getProductById);

// ADMIN ROUTES
router.post(
    "/",
    protect,
    adminOnly,
    upload.array("images", 5),
    createProduct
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