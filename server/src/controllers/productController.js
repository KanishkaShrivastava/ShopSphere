import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

export const getAdminProducts = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(
            100,
            Math.max(1, Number(req.query.limit) || 100)
        );

        const filter = {};

        if (req.query.search?.trim()) {
            const search = req.query.search.trim();

            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { sku: { $regex: search, $options: "i" } }
            ];
        }

        if (req.query.status === "active") {
            filter.isActive = true;
        }

        if (req.query.status === "inactive") {
            filter.isActive = false;
        }

        const [products, total] = await Promise.all([
            Product.find(filter)
                .populate("category", "name slug")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            Product.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            total,
            page,
            pages: Math.ceil(total / limit),
            products: products.map(product =>
                formatProduct(product, req)
            )
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const getBaseURL = (req) => {
    return (
        process.env.PUBLIC_API_URL ||
        `${req.protocol}://${req.get("host")}`
    ).replace(/\/$/, "");
};

// Convert relative image paths into browser-accessible URLs
const formatProduct = (product, req) => {

    const data = product.toObject
        ? product.toObject()
        : { ...product };

    const baseURL = getBaseURL(req);

    data.images = (data.images || []).map(image => {

        if (/^https?:\/\//i.test(image)) {
            return image;
        }

        return `${baseURL}/${image.replace(/^\/+/, "")}`;
    });

    return data;
};

export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        await product.deleteOne();

        // Remove locally stored product images
        const uploadsRoot = path.resolve("uploads");

        await Promise.all(
            (product.images || []).map(async image => {
                if (!image.startsWith("/uploads/")) return;

                const filePath = path.resolve(
                    uploadsRoot,
                    image.replace(/^\/uploads\//, "")
                );

                if (!filePath.startsWith(`${uploadsRoot}${path.sep}`)) {
                    return;
                }

                await fs.unlink(filePath).catch(() => {});
            })
        );

        res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET ALL PRODUCTS
export const getProducts = async (req, res) => {
    try {

        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 100));

        const filter = {
            isActive: { $ne: false }
        };

        if (req.query.category) {
            filter.category = req.query.category;
        }

        if (req.query.search?.trim()) {

            const search = req.query.search.trim();

            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { sku: { $regex: search, $options: "i" } }
            ];
        }

        if (req.query.featured === "true") {
            filter.isFeatured = true;
        }

        const [products, total] = await Promise.all([

            Product.find(filter)
                .populate("category", "name slug")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            Product.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            total,
            page,
            pages: Math.ceil(total / limit),
            products: products.map(product =>
                formatProduct(product, req)
            )
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET SINGLE PRODUCT
export const getProductById = async (req, res) => {
    try {

        const identifier = req.params.id;

        const conditions = [
            { sku: identifier.toUpperCase() }
        ];

        if (/^[0-9a-fA-F]{24}$/.test(identifier)) {
            conditions.push({ _id: identifier });
        }

        const product = await Product.findOne({
            $or: conditions,
            isActive: { $ne: false }
        }).populate("category", "name slug");

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.json({
            success: true,
            product: formatProduct(product, req)
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// CREATE PRODUCT
export const createProduct = async (req, res) => {
    try {

        const images = (req.files || []).map(file =>
            `/uploads/products/${file.filename}`
        );

        const product = await Product.create({
            name: req.body.name,
            description: req.body.description,
            price: Number(req.body.price),
            oldPrice: req.body.oldPrice
                ? Number(req.body.oldPrice)
                : null,
            category: req.body.category,
            stock: Number(req.body.stock || 0),
            sku: req.body.sku,
            images
        });

        res.status(201).json({
            success: true,
            product: formatProduct(product, req)
        });

    } catch (error) {

        await deleteUploadedFiles(req.files);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ADD IMAGES TO EXISTING PRODUCT
export const uploadProductImages = async (req, res) => {
    try {

        if (!req.files?.length) {
            return res.status(400).json({
                success: false,
                message: "Please select images"
            });
        }

        const product = await Product.findOne({
            sku: req.params.sku.toUpperCase()
        });

        if (!product) {

            await deleteUploadedFiles(req.files);

            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const newImages = req.files.map(file =>
            `/uploads/products/${file.filename}`
        );

        product.images = [
            ...(product.images || []),
            ...newImages
        ];

        await product.save();

        res.json({
            success: true,
            message: "Images uploaded successfully",
            product: formatProduct(product, req)
        });

    } catch (error) {

        await deleteUploadedFiles(req.files);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// REPLACE PRODUCT IMAGES
export const replaceProductImages = async (req, res) => {
    try {

        if (!req.files?.length) {
            return res.status(400).json({
                success: false,
                message: "Please select replacement images"
            });
        }

        const product = await Product.findOne({
            sku: req.params.sku.toUpperCase()
        });

        if (!product) {

            await deleteUploadedFiles(req.files);

            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const oldImages = (product.images || []).filter(
            image => image.startsWith("/uploads/")
        );

        product.images = req.files.map(file =>
            `/uploads/products/${file.filename}`
        );

        await product.save();

        const uploadsRoot = path.resolve("uploads");

        await Promise.all(
            oldImages.map(image => {

                const filePath = path.resolve(
                    uploadsRoot,
                    image.replace(/^\/uploads\//, "")
                );

                if (!filePath.startsWith(`${uploadsRoot}${path.sep}`)) {
                    return Promise.resolve();
                }

                return fs.unlink(filePath).catch(() => {});
            })
        );

        res.json({
            success: true,
            message: "Images replaced successfully",
            product: formatProduct(product, req)
        });

    } catch (error) {

        await deleteUploadedFiles(req.files);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const {
            name,
            description,
            price,
            oldPrice,
            category,
            stock,
            sku,
            isActive,
            isFeatured
        } = req.body;

        if (name !== undefined) product.name = name;
        if (description !== undefined) {
            product.description = description;
        }

        if (price !== undefined) {
            product.price = Number(price);
        }

        if (oldPrice !== undefined) {
            product.oldPrice =
                oldPrice === "" || oldPrice === null
                    ? null
                    : Number(oldPrice);
        }

        if (stock !== undefined) {
            product.stock = Number(stock);
        }

        if (category !== undefined) {
            if (!mongoose.Types.ObjectId.isValid(category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID"
                });
            }

            const categoryExists =
                await Category.exists({ _id: category });

            if (!categoryExists) {
                return res.status(400).json({
                    success: false,
                    message: "Category not found"
                });
            }

            product.category = category;
        }

        if (sku !== undefined) product.sku = sku;
        if (isActive !== undefined) {
            product.isActive = isActive === true || isActive === "true";
        }
        if (isFeatured !== undefined) {
            product.isFeatured =
                isFeatured === true || isFeatured === "true";
        }

        await product.save();

        const updatedProduct = await Product.findById(id)
            .populate("category", "name slug");

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product: formatProduct(updatedProduct, req)
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};