import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addToCart } from "../features/cart/cartSlice";
import { formatPrice } from "../utils/formatPrice";

function ProductCard({ product, onAddToCart }) {
  const dispatch = useDispatch();
  const [added, setAdded] = useState(false);

  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  const rating =
    typeof product.rating === "object"
      ? (product.rating?.rate ?? 0)
      : (product.rating ?? 0);

  const handleAdd = () => {
    if (onAddToCart) {
      onAddToCart(product);
    } else {
      dispatch(addToCart({ product, quantity: 1 }));
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="group flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg">
      <Link to={`/products/${product.id}`} className="block">
        <div className="relative mb-3.5 flex h-48 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-contain p-3.5 transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
              No Image Available
            </div>
          )}

          {discount > 0 && (
            <span className="absolute top-2.5 left-2.5 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
              {discount}% OFF
            </span>
          )}
        </div>
      </Link>

      <h3
        className="mb-2 min-h-10.5 line-clamp-2 text-[15px] font-semibold leading-snug text-slate-900"
        title={product.name}
      >
        {product.name}
      </h3>

      <p className="mb-2 text-xs font-medium text-slate-500">
        ⭐ {Number(rating).toFixed(1)}
      </p>

      <div className="mb-2.5 flex items-baseline gap-2.5">
        <span className="text-lg font-bold text-slate-900">
          {formatPrice(product.price)}
        </span>
        {product.oldPrice && (
          <del className="text-sm text-slate-400">
            {formatPrice(product.oldPrice)}
          </del>
        )}
      </div>

      <Link
        to={`/products/${product.id}`}
        className="mt-auto text-sm font-medium text-blue-600 hover:underline"
      >
        View Details
      </Link>

      <button
        type="button"
        onClick={handleAdd}
        className={`mt-3 w-full cursor-pointer rounded-lg py-2.5 text-sm font-semibold text-white transition ${
          added
            ? "bg-emerald-600 hover:bg-emerald-700"
            : "bg-blue-600 hover:bg-blue-700"
        }`}
      >
        {added ? "Added!" : "Add to Cart"}
      </button>
    </div>
  );
}

export default ProductCard;
