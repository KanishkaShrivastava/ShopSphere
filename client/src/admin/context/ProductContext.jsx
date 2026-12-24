import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import api from "../../api/v1/axios";

const ProductContext = createContext(null);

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

  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch one page. The backend decides the page size.
  const fetchProducts = useCallback(async (page = 1) => {
  try {
    setError("");

    const response = await api.get("/products", {
      params: {
        page,
        limit: 20,
      },
    });

    const data = response.data;
    const list = (data.products || []).map(normalizeServerProduct);

    setProducts(list);

    setPagination({
      page: data.page ?? page,
      pages: data.pages ?? 1,
      total: data.total ?? 0,
    });

    return list;
  } catch (err) {
    setError(
      err.response?.data?.message || "Unable to fetch products."
    );
    throw err;
  }
}, []);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await api.get("/categories");
      const list = response.data?.categories || [];

      setCategories(list);
      return list;
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch categories."
      );
      throw err;
    }
  }, []);

  // Call this only when both products and categories need refreshing.
  const refreshData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      await Promise.all([
        fetchProducts(1),
        fetchCategories(),
      ]);
    } catch (err) {
      console.error("Data loading error:", err);
    } finally {
      setLoading(false);
    }
  }, [fetchProducts, fetchCategories]);

  // Do not fetch products here. Each page owns its product request.
  useEffect(() => {
    let active = true;

    async function loadCategories() {
      setLoading(true);

      try {
        await fetchCategories();
      } catch (err) {
        console.error("Category loading error:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCategories();

    return () => {
      active = false;
    };
  }, [fetchCategories]);

  // PRODUCT OPERATIONS

  async function addProduct(product) {
    try {
      setError("");

      const formData = createProductFormData(product);
      const response = await api.post("/products", formData);

      const newProduct = normalizeServerProduct(response.data.product);

      setProducts((previous) => [newProduct, ...previous]);

      return {
        success: true,
        product: newProduct,
        message: response.data.message || "Product added successfully.",
      };
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to add product.";

      setError(message);
      return { success: false, message };
    }
  }

  async function updateProduct(id, updatedData) {
    try {
      setError("");

      const images = updatedData.images
        ? Array.from(updatedData.images)
        : [];

      const newImages = images.filter((image) => image instanceof File);

      const payload = { ...updatedData };
      delete payload.images;
      delete payload.image;

      const response = await api.put(`/products/${id}`, payload);

      let updatedProduct = normalizeServerProduct(response.data.product);

      // The image endpoint identifies the product by SKU.
      if (newImages.length > 0) {
        const imageData = new FormData();

        newImages.forEach((image) => {
          imageData.append("images", image);
        });

        const imageResponse = await api.put(
          `/products/${updatedProduct.sku}/images`,
          imageData
        );

        updatedProduct = normalizeServerProduct(imageResponse.data.product);
      }

      setProducts((previous) =>
        previous.map((product) =>
          String(product.id) === String(id) ? updatedProduct : product
        )
      );

      return {
        success: true,
        product: updatedProduct,
        message:
          response.data.message || "Product updated successfully.",
      };
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to update product.";

      setError(message);
      return { success: false, message };
    }
  }

  async function deleteProduct(id) {
    try {
      setError("");

      const response = await api.delete(`/products/${id}`);

      setProducts((previous) =>
        previous.filter((product) => String(product.id) !== String(id))
      );

      return {
        success: true,
        message:
          response.data.message || "Product deleted successfully.",
      };
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to delete product.";

      setError(message);
      return { success: false, message };
    }
  }

  // CATEGORY OPERATIONS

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
        description:
          typeof categoryData === "string"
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

  async function updateCategory(categoryId, newName) {
    const name = newName.trim();

    if (!name) {
      return {
        success: false,
        message: "Category name is required.",
      };
    }

    try {
      const response = await api.put(`/categories/${categoryId}`, {
        name,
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
          err.response?.data?.message || "Unable to update category.",
      };
    }
  }

  async function deleteCategory(categoryId) {
    try {
      const response = await api.delete(`/categories/${categoryId}`);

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
        pagination,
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
    throw new Error("useProducts must be used inside ProductProvider");
  }

  return context;
}