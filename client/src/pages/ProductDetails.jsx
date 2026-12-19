import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useProducts } from "../admin/context/ProductContext";
import { addToCart } from "../features/cart/cartSlice";
import { formatPrice } from "../utils/formatPrice";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { products } = useProducts();

  const product = products.find((item) => String(item.id) === String(id)) || null;
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  function increaseQuantity() {
    setQuantity((prev) => prev + 1);
  }

  function decreaseQuantity() {
    setQuantity((prev) => Math.max(1, prev - 1));
  }

  function handleAddToCart() {
    if (!product) return;
    dispatch(addToCart({ product, quantity }));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1500);
  }

  function handleBuyNow() {
    if (!product) return;
    dispatch(addToCart({ product, quantity }));
    navigate("/cart");
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-[7%] py-24 text-center">
        <h2 className="mb-5 text-2xl font-bold text-slate-900">
          Product not found.
        </h2>
        <Link
          to="/products"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="px-[4%] py-8 sm:px-[7%] sm:py-10">
      <Link
        to="/products"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
      >
        ← Back to Products
      </Link>

      <div className="grid grid-cols-1 gap-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-md sm:p-9 lg:grid-cols-[1fr_1.2fr]">
        <div className="flex min-h-85 items-center justify-center rounded-xl bg-slate-100 p-7">
          <img
            src={product.image}
            alt={product.name}
            className="max-h-90 max-w-full object-contain"
          />
        </div>

        <div className="flex flex-col">
          <span className="mb-3.5 inline-block w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-bold tracking-wider text-blue-600 uppercase">
            {product.category?.name}
          </span>

          <h1 className="mb-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {product.name}
          </h1>

          <p className="mb-4 text-sm text-slate-600">
            ⭐ {Number(product.rating).toFixed(1)} / 5 ({product.ratingCount}{" "}
            reviews)
          </p>

          <div className="mb-4 flex items-baseline gap-3">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              {formatPrice(product.price)}
            </h2>
            {product.oldPrice && (
              <del className="text-lg text-slate-400">
                {formatPrice(product.oldPrice)}
              </del>
            )}
          </div>

          <p className="mb-7 leading-relaxed text-slate-600">
            {product.description}
          </p>

          <div className="mb-7 flex items-center gap-3.5 font-medium text-slate-700">
            <span>Quantity:</span>
            <div className="inline-flex items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
              <button
                type="button"
                onClick={decreaseQuantity}
                className="cursor-pointer bg-slate-100 px-3.5 py-2 text-base font-semibold transition hover:bg-slate-200"
              >
                -
              </button>
              <span className="min-w-10 px-4 text-center font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={increaseQuantity}
                className="cursor-pointer bg-slate-100 px-3.5 py-2 text-base font-semibold transition hover:bg-slate-200"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3.5">
            <button
              type="button"
              onClick={handleAddToCart}
              className="cursor-pointer rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              {addedFeedback ? "Added to Cart!" : "Add to Cart"}
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
