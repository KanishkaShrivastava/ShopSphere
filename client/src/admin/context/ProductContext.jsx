
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import api from "../../api/v1/axios";

const ProductContext = createContext(null);

// Normalize backend product response for existing admin components
function normalizeServerProduct(p) {
  const images = Array.isArray(p.images)
    ? p.images
    : p.image
      ? [p.image]
      : [];

  return {
    ...p,
    id: p._id || p.id,
    images,
    image: images[0] || "",
    category:
      typeof p.category === "object" && p.category !== null
        ? p.category.name
        : p.category || "General",
    categoryId:
      typeof p.category === "object" && p.category !== null
        ? p.category._id
        : p.category,
    rating: p.ratingAverage ?? p.rating ?? 0,
    ratingCount: p.ratingCount ?? 0,
  };
}

// Convert product data into a request body.
// Supports File objects, FileLists, arrays of files and existing image URLs.
function createProductFormData(product) {
  const formData = new FormData();

  const fields = [
    "name",
    "description",
    "price",
    "oldPrice",
    "category",
    "stock",
    "sku",
    "isActive",
    "isFeatured",
  ];

  fields.forEach((field) => {
    if (product[field] !== undefined && product[field] !== null) {
      formData.append(field, product[field]);
    }
  });

  const images = product.images
    ? Array.from(product.images)
    : product.image instanceof File
      ? [product.image]
      : [];

  images.forEach((image) => {
    if (image instanceof File) {
      formData.append("images", image);
    }
  });

  return formData;
}

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH ADMIN PRODUCTS
  const fetchProducts = useCallback(async () => {
    try {
      const response = await api.get("/products");

      const serverProducts = response.data?.products || [];

      setProducts(serverProducts.map(normalizeServerProduct));

      return serverProducts;
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to fetch products.";

      setError(message);
      throw err;
    }
  }, []);

  // FETCH CATEGORIES
  const fetchCategories = useCallback(async () => {
    try {
      const response = await api.get("/categories");

      const serverCategories = response.data?.categories || [];

      setCategories(serverCategories);

      return serverCategories;
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to fetch categories.";

      setError(message);
      throw err;
    }
  }, []);

  // INITIAL DATA LOAD
  const refreshData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      await Promise.all([
        fetchProducts(),
        fetchCategories(),
      ]);
    } catch (err) {
      console.error("Admin data loading error:", err);
    } finally {
      setLoading(false);
    }
  }, [fetchProducts, fetchCategories]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // ==========================================
  // PRODUCT OPERATIONS
  // ==========================================

  // ADD PRODUCT
  async function addProduct(product) {
    try {
      setError("");

      const formData = createProductFormData(product);

      const response = await api.post(
        "/products",
        formData
      );

      const newProduct = normalizeServerProduct(
        response.data.product
      );

      setProducts((previous) => [
        newProduct,
        ...previous,
      ]);

      return {
        success: true,
        product: newProduct,
        message: response.data.message || "Product added successfully.",
      };
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to add product.";

      setError(message);

      return {
        success: false,
        message,
      };
    }
  }

  // UPDATE PRODUCT
  async function updateProduct(id, updatedData) {
    try {
      setError("");

      const hasNewImages =
        updatedData.images &&
        Array.from(updatedData.images).some(
          (image) => image instanceof File
        );

      // Product details and images use separate backend routes.
      const payload = { ...updatedData };

      delete payload.images;
      delete payload.image;

      const response = await api.put(
        `/products/${id}`,
        payload
      );

      let updatedProduct = normalizeServerProduct(
        response.data.product
      );

      if (hasNewImages) {
        const imageData = new FormData();

        Array.from(updatedData.images).forEach((image) => {
          if (image instanceof File) {
            imageData.append("images", image);
          }
        });

        const imageResponse = await api.put(
          `/products/${updatedProduct.sku}/images`,
          imageData
        );

        updatedProduct = normalizeServerProduct(
          imageResponse.data.product
        );
      }

      setProducts((previous) =>
        previous.map((product) =>
          String(product.id) === String(id)
            ? updatedProduct
            : product
        )
      );

      return {
        success: true,
        product: updatedProduct,
        message: response.data.message || "Product updated successfully.",
      };
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to update product.";

      setError(message);

      return {
        success: false,
        message,
      };
    }
  }

  // DELETE PRODUCT
  async function deleteProduct(id) {
    try {
      setError("");

      const response = await api.delete(
        `/products/${id}`
      );

      setProducts((previous) =>
        previous.filter(
          (product) => String(product.id) !== String(id)
        )
      );

      return {
        success: true,
        message: response.data.message || "Product deleted successfully.",
      };
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to delete product.";

      setError(message);

      return {
        success: false,
        message,
      };
    }
  }

  // CATEGORY OPERATIONS

  // ADD CATEGORY
  async function addCategory(categoryData) {
    const name =
      typeof categoryData === "string"
        ? categoryData.trim()
        : categoryData.name?.trim();

    if (!name) {
      return {
        success: false,
        message: "Category name is required.",
      };
    }

    try {
      const response = await api.post("/categories", {
        name,
        description: typeof categoryData === "string"
    ? ""
    : categoryData.description || "",
      });

      await fetchCategories();

      return {
        success: true,
        category: response.data.category,
        message: response.data.message,
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message || "Unable to add category.",
      };
    }
  }

  // UPDATE CATEGORY
  async function updateCategory(categoryId, newName) {
    const name = newName.trim();

    if (!name) {
      return {
        success: false,
        message: "Category name is required.",
      };
    }

    try {
      const response = await api.put(
        `/categories/${categoryId}`,
        { name }
      );

      await Promise.all([
        fetchCategories(),
        fetchProducts(),
      ]);

      return {
        success: true,
        category: response.data.category,
        message: response.data.message,
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message || "Unable to update category.",
      };
    }
  }

  // DELETE CATEGORY
  async function deleteCategory(categoryId) {
    try {
      const response = await api.delete(
        `/categories/${categoryId}`
      );

      await fetchCategories();

      return {
        success: true,
        message: response.data.message,
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message || "Unable to delete category.",
      };
    }
  }

  return (
    <ProductContext.Provider
      value={{
        products,
        categories,
        loading,
        error,

        fetchProducts,
        fetchCategories,
        refreshData,

        addProduct,
        updateProduct,
        deleteProduct,

        addCategory,
        updateCategory,
        deleteCategory,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProducts() {
  const context = useContext(ProductContext);

  if (!context) {
    throw new Error(
      "useProducts must be used inside ProductProvider"
    );
  }

  return context;
}
