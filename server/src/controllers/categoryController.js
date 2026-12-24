import mongoose from "mongoose";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

import {
  getCacheVersion,
  getCache,
  setCache,
  invalidateCache,
} from "../utils/cache.js";

// GET CATEGORIES
export const getCategories = async (req, res) => {
  try {
    const version = await getCacheVersion("categories");

    const cacheKey = `categories:v${version}:all`;

    // Check Redis cache
    const cached = await getCache(cacheKey);

    if (cached) {
      return res.status(200).json(cached);
    }

    // Fetch from MongoDB
    const categories = await Category.find().lean();

    const result = {
      success: true,
      categories,
    };

    // Store in Redis for 10 minutes
    await setCache(cacheKey, result, 600);

    return res.status(200).json(result);

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE CATEGORY - ADMIN
export const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const category = await Category.create({
      name: name.trim(),
      description,
    });

    // Invalidate category and product caches
    await invalidateCache("categories", "products");

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category,
    });
  } catch (error) {
    console.error("Create category error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Category name or slug already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create category.",
    });
  }
};

// UPDATE CATEGORY - ADMIN
export const updateCategory = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    if (req.body.name !== undefined) {
      if (
        typeof req.body.name !== "string" ||
        !req.body.name.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Category name cannot be empty.",
        });
      }

      category.name = req.body.name.trim();
    }

    if (req.body.description !== undefined) {
      category.description = req.body.description;
    }

    await category.save();

    // Products also contain populated category data
    await invalidateCache("categories", "products");

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category,
    });
  } catch (error) {
    console.error("Update category error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Category name or slug already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update category.",
    });
  }
};

// DELETE CATEGORY - ADMIN
export const deleteCategory = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const assignedProducts = await Product.countDocuments({
      category: category._id,
    });

    if (assignedProducts > 0) {
      return res.status(409).json({
        success: false,
        message:
          "Cannot delete a category assigned to products. Reassign or remove those products first.",
      });
    }

    await category.deleteOne();

    // Invalidate category and product caches
    await invalidateCache("categories", "products");

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    console.error("Delete category error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete category.",
    });
  }
};