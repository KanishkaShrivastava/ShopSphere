import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useProducts } from "../admin/context/ProductContext";
import ProductCard from "../components/ProductCard";

function Home() {
  const navigate = useNavigate();

  const {
    products,
    categories: allCategories,
    fetchProducts,
  } = useProducts();

  // Fetch products when Home page loads
  useEffect(() => {
    fetchProducts(1, 20).catch((error) => {
      console.error("Failed to fetch homepage products:", error);
    });
  }, [fetchProducts]);

  const categories = allCategories.slice(0, 4);

  // Display top 8 rated products
  const featuredProducts = [...products]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 8);

  return (
    <div>
      {/* HERO SECTION */}
      <section className="border-b border-slate-200 bg-linear-to-br from-indigo-50 via-blue-50 to-slate-50 px-[7%] py-24 text-center">
        <h1 className="mx-auto mb-4 max-w-2xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Shop Smarter with ShopSphere
        </h1>

        <p className="mx-auto mb-7 max-w-xl text-base text-slate-600 sm:text-lg">
          Explore curated electronics, fashion, and everyday essentials at
          unbeatable prices.
        </p>

        <button
          type="button"
          onClick={() => navigate("/products")}
          className="cursor-pointer rounded-lg bg-blue-600 px-7 py-3.5 text-base font-semibold text-white shadow-md shadow-blue-600/25 transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
        >
          Shop All Products
        </button>
      </section>

      {/* CATEGORIES SECTION */}
      {categories.length > 0 && (
        <section className="px-[7%] pt-12 pb-3">
          <h2 className="mb-5 text-2xl font-bold tracking-tight text-slate-900">
            Shop by Category
          </h2>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className="rounded-xl border border-slate-200 bg-white px-4 py-6 text-center font-semibold capitalize text-slate-800 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-600 hover:text-blue-600 hover:shadow-md"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* FEATURED PRODUCTS SECTION */}
      <section className="px-[7%] py-11">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Featured Products
          </h2>

          <Link
            to="/products"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;