
import fs from "fs";
import path from "path";
import axios from "axios";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

import mongoose from "mongoose";
import Product from "../src/models/Product.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(
    __dirname,
    "../uploads/products"
);

fs.mkdirSync(uploadDir, { recursive: true });

const downloadImage = async (url, sku, index) => {
    try {
        if (!url || !url.startsWith("http")) {
            console.log(`Invalid image URL for ${sku}`);
            return null;
        }

        const response = await axios.get(url, {
            responseType: "arraybuffer",
            timeout: 20000
        });

        const contentType = response.headers["content-type"];

        if (!contentType?.startsWith("image/")) {
            console.log(`Not an image: ${url}`);
            return null;
        }

        const extensionMap = {
            "image/jpeg": ".jpg",
            "image/png": ".png",
            "image/webp": ".webp"
        };

        const extension = extensionMap[contentType.split(";")[0]];

        if (!extension) {
            console.log(`Unsupported image type: ${contentType}`);
            return null;
        }

        const filename = `${sku}-${index}${extension}`;

        const filePath = path.join(uploadDir, filename);

        fs.writeFileSync(filePath, response.data);

        console.log(`Downloaded: ${filename}`);

        return `/uploads/products/${filename}`;

    } catch (error) {
        console.log(`Failed: ${sku}`, error.message);
        return null;
    }
};

const importImages = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected");

        const products = await Product.find();

        for (const product of products) {

            if (!product.images?.length) {
                console.log(`No images: ${product.name}`);
                continue;
            }

            const updatedImages = [];

            for (let i = 0; i < product.images.length; i++) {

                const imageURL = product.images[i];

                // Already downloaded
                if (imageURL.startsWith("/uploads/")) {
                    updatedImages.push(imageURL);
                    continue;
                }

                const localPath = await downloadImage(
                    imageURL,
                    product.sku,
                    i
                );

                if (localPath) {
                    updatedImages.push(localPath);
                }
            }

            if (updatedImages.length > 0) {
                product.images = updatedImages;
                await product.save();
            }
        }

        console.log("All product images processed");

    } catch (error) {
        console.error("Image import failed:", error);

    } finally {
        await mongoose.disconnect();
    }
};

importImages();
