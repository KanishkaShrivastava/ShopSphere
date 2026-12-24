import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useProducts } from "../admin/context/ProductContext";
import api from "../api/v1/axios";
import ProductCard from "../components/ProductCard";

function normalizeProduct(p) {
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

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "All";

  const { categories: storeCategories, loading: categoriesLoading } =
    useProducts();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);

  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const categories = [
    "All",
    ...(storeCategories || []).map((cat) => cat.name),
  ];

  const selectedCategory = (storeCategories || []).find(
    (cat) => cat.name === category
  );

  const categoryId = selectedCategory?._id;

  useEffect(() => {
    setCurrentPage(1);
  }, [category]);

  useEffect(() => {
    // Wait for categories before resolving a category name to its ID.
    if (categoriesLoading) return;

    if (category !== "All" && !categoryId) {
      setProducts([]);
      setTotalProducts(0);
      setTotalPages(1);
      setError("Category not found.");
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function fetchProducts() {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/products", {
  signal: controller.signal,
  params: {
    page: currentPage,
    limit: 20,
    ...(categoryId && { category: categoryId }),
    ...(search.trim() && { search: search.trim() }),
  },
});

        if (!active) return;

        const data = response.data;

        setProducts((data.products || []).map(normalizeProduct));
        setTotalPages(Math.max(1, data.pages || 1));
        setTotalProducts(data.total || 0);
      } catch (err) {
        if (!active || err.code === "ERR_CANCELED") return;
        setProducts([]);
        setTotalProducts(0);
        setTotalPages(1);
        setError(
          err.response?.data?.message || "Unable to load products."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProducts();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    currentPage,
    category,
    categoryId,
    categoriesLoading,
    search,
    minPrice,
    maxPrice,
    sort,
  ]);

  function handleCategoryChange(cat) {
    setCurrentPage(1);

    const nextParams = new URLSearchParams(searchParams);

    if (cat === "All") {
      nextParams.delete("category");
    } else {
      nextParams.set("category", cat);
    }

    setSearchParams(nextParams);
  }

  function clearFilters() {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    setSort("default");
    setCurrentPage(1);
    handleCategoryChange("All");
  }

  return (
    <div className="px-[4%] py-8 sm:px-[7%] sm:py-10">
      <h1 className="mb-6 text-3xl font-bold tracking-tight text-slate-900">
        Shop All Products
      </h1>

      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 sm:w-2/3"
        />

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 sm:w-64"
        >
          <option value="default">Default Sorting</option>
          <option value="low-high">Price: Low to High</option>
          <option value="high-low">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-7 md:grid-cols-[240px_1fr]">
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="mb-4 text-lg font-bold text-slate-900">
            Filters
          </h3>

          <h4 className="mt-5 mb-3 text-xs font-bold tracking-wider text-slate-500 uppercase">
            Category
          </h4>

          <div className="space-y-2.5">
            {categories.map((cat) => (
              <label
                key={cat}
                className="flex cursor-pointer items-center gap-2.5 text-sm capitalize text-slate-600 hover:text-slate-900"
              >
                <input
                  type="radio"
                  name="category"
                  checked={category === cat}
                  onChange={() => handleCategoryChange(cat)}
                  className="accent-blue-600"
                />
                {cat}
              </label>
            ))}
          </div>

          <h4 className="mt-6 mb-3 text-xs font-bold tracking-wider text-slate-500 uppercase">
            Price Range
          </h4>

          <input
            type="number"
            min="0"
            placeholder="Minimum price"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setCurrentPage(1);
            }}
            className="mb-2.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-600"
          />

          <input
            type="number"
            min="0"
            placeholder="Maximum price"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setCurrentPage(1);
            }}
            className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-600"
          />

          <button
            type="button"
            onClick={clearFilters}
            className="mt-2 w-full cursor-pointer rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Clear Filters
          </button>
        </aside>

        <section className="min-w-0">
          {loading ? (
            <p className="py-12 text-center text-slate-500">
              Loading products...
            </p>
          ) : error ? (
            <p className="py-12 text-center text-red-600">{error}</p>
          ) : (
            <>
              <p className="mb-4 text-sm text-slate-500">
                Showing {products.length} of {totalProducts} products
              </p>

              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3">
                {products.length > 0 ? (
                  products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))
                ) : (
                  <p className="col-span-full py-12 text-center text-slate-500">
                    No products found.
                  </p>
                )}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    Previous
                  </button>

                  <span className="text-sm font-medium text-slate-600">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default Products;