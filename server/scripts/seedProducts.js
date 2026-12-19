import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Product from "../src/models/Product.js";
import Category from "../src/models/Category.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
dotenv.config({ path: path.join(projectRoot, ".env") });

const productsPath = path.join(projectRoot, "data", "products.json");

const seedProducts = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing. Add it to the server/.env file.");
  }

  await mongoose.connect(process.env.MONGO_URI, {
  dbName: "shopsphere"
});

console.log("MongoDB connected");

  const products = JSON.parse(fs.readFileSync(productsPath, "utf8"));
  if (!Array.isArray(products) || products.length === 0) {
    throw new Error("data/products.json must contain a non-empty JSON array.");
  }

  const categoryMap = new Map();
  const categoryNames = [...new Set(products.map((item) => item.categoryName).filter(Boolean))];

  for (const name of categoryNames) {
    const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const category = await Category.findOneAndUpdate(
      { name },
      { $set: { name, slug, isActive: true } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    categoryMap.set(name, category._id);
  }

  let inserted = 0;
  let updated = 0;
  let unchanged = 0;

  for (const item of products) {
    const { categoryName, ...productData } = item;
    const categoryId = categoryMap.get(categoryName);
    if (!categoryId) throw new Error(`Unknown or missing categoryName for SKU ${item.sku || "(no SKU)"}`);
    if (!productData.sku) throw new Error(`SKU is required for product: ${item.name || "(unnamed)"}`);

    // Existing uploaded Multer paths are preserved when reseeding. JSON image URLs
    // are used only when the product has no images yet.
    const existing = await Product.findOne({ sku: productData.sku }).select("images").lean();
    const images = existing?.images?.some((image) => image.startsWith("/uploads/"))
      ? existing.images
      : (Array.isArray(productData.images) ? productData.images : []);

    const result = await Product.updateOne(
      { sku: productData.sku },
      { $set: { ...productData, images, category: categoryId } },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    if (result.upsertedCount) inserted += 1;
    else if (result.modifiedCount) updated += 1;
    else unchanged += 1;
  }

  console.log(`Products in JSON: ${products.length}`);
  console.log(`Products inserted: ${inserted}`);
  console.log(`Products updated: ${updated}`);
  console.log(`Products unchanged: ${unchanged}`);
  console.log("Product seeding completed.");
};

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  try {
    await seedProducts();
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
}
