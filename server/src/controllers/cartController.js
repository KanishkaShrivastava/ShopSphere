import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

import {
  getCache,
  setCache,
  getCacheVersion,
  invalidateCache,
} from "../utils/cache.js";

// GET CUSTOMER CART
export const getCart = async (req, res) => {
  try {
    const userId = req.user._id.toString();

    const cartVersion = await getCacheVersion("cart");
    const productVersion = await getCacheVersion("products");

    const cacheKey =
      `cart:${userId}:v${cartVersion}:p${productVersion}`;

    const cached = await getCache(cacheKey);

    if (cached) {
      return res.status(200).json(cached);
    }

    let cart = await Cart.findOne({ user: userId })
      .populate(
        "items.product",
        "name price images stock isActive"
      );

    if (!cart) {
      cart = await Cart.create({
        user: userId,
        items: [],
      });
    }

    const validItems = cart.items.filter(
      (item) => item.product && item.product.isActive
    );

    const items = validItems.map((item) => ({
      product: item.product,
      quantity: item.quantity,
      lineTotal: item.product.price * item.quantity,
    }));

    const data = {
      success: true,
      items,
      totalItems: items.reduce(
        (total, item) => total + item.quantity,
        0
      ),
      totalAmount: items.reduce(
        (total, item) => total + item.lineTotal,
        0
      ),
    };

    await setCache(cacheKey, data, 60);

    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve cart.",
    });
  }
};

// ADD PRODUCT TO CART
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer.",
      });
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity exceeds available stock.",
      });
    }

    let cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      cart = new Cart({
        user: req.user._id,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;

      if (newQuantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: "Not enough stock available.",
        });
      }

      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        product: productId,
        quantity,
      });
    }

    await cart.save();

    // Invalidate cart cache
    await invalidateCache("cart");

    await cart.populate(
      "items.product",
      "name price images stock isActive"
    );

    res.status(200).json({
      success: true,
      message: "Product added to cart.",
      cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to add product to cart.",
    });
  }
};

// UPDATE PRODUCT QUANTITY
export const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer.",
      });
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity exceeds available stock.",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    const item = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Product is not in your cart.",
      });
    }

    item.quantity = quantity;

    await cart.save();

    await invalidateCache("cart");

    await cart.populate(
      "items.product",
      "name price images stock isActive"
    );

    res.status(200).json({
      success: true,
      message: "Cart quantity updated.",
      cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update cart.",
    });
  }
};

// REMOVE PRODUCT FROM CART
export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    const originalLength = cart.items.length;

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    if (cart.items.length === originalLength) {
      return res.status(404).json({
        success: false,
        message: "Product is not in your cart.",
      });
    }

    await cart.save();

    await invalidateCache("cart");

    res.status(200).json({
      success: true,
      message: "Product removed from cart.",
      cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to remove product.",
    });
  }
};

// CLEAR CART
export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Cart is already empty.",
      });
    }

    cart.items = [];

    await cart.save();

    await invalidateCache("cart");

    res.status(200).json({
      success: true,
      message: "Cart cleared successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to clear cart.",
    });
  }
};