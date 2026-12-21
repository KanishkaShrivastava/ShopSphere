import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCart,
  removeFromCart,
  selectCartItems,
  selectCartSubtotal,
  updateQuantity,
} from "../features/cart/cartSlice";
import { formatPrice } from "../utils/formatPrice";

const FREE_SHIPPING_THRESHOLD = 1000;
const SHIPPING_FEE = 99;

function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);

  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-[7%] py-24 text-center">
        <h1 className="mb-3 text-3xl font-bold tracking-tight text-slate-900">
          Your Shopping Cart is Empty
        </h1>
        <p className="mb-7 text-slate-600">
          Looks like you haven&apos;t added anything to your cart yet.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="px-[4%] py-8 sm:px-[7%] sm:py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Shopping Cart
        </h1>
        <button
          type="button"
          onClick={() => dispatch(clearCart())}
          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[74px_1fr] items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-[96px_1fr_auto] sm:gap-5"
            >
              <Link
                to={`/products/${item.id}`}
                className="flex h-20 w-20 items-center justify-center rounded-lg bg-slate-100 p-2 sm:h-24 sm:w-24"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="max-h-full max-w-full object-contain"
                />
              </Link>

              <div>
                <Link
                  to={`/products/${item.id}`}
                  className="mb-1 block font-semibold text-slate-900 hover:text-blue-600"
                >
                  {item.name}
                </Link>
                {item.category && (
                  <p className="mb-1.5 text-xs capitalize text-slate-500">
                    {item.category}
                  </p>
                )}
                <p className="font-semibold text-blue-600">
                  {formatPrice(item.price)}
                </p>
              </div>

              <div className="col-span-full flex flex-row items-center justify-between gap-2.5 sm:col-span-1 sm:flex-col sm:items-end">
                <div className="inline-flex items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.name}`}
                    onClick={() =>
                      dispatch(
                        updateQuantity({
                          id: item.id,
                          quantity: item.quantity - 1,
                        })
                      )
                    }
                    className="cursor-pointer bg-slate-100 px-3 py-1.5 text-sm font-semibold hover:bg-slate-200"
                  >
                    -
                  </button>
                  <span className="min-w-8 px-3 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.name}`}
                    onClick={() =>
                      dispatch(
                        updateQuantity({
                          id: item.id,
                          quantity: item.quantity + 1,
                        })
                      )
                    }
                    className="cursor-pointer bg-slate-100 px-3 py-1.5 text-sm font-semibold hover:bg-slate-200"
                  >
                    +
                  </button>
                </div>

                <p className="font-bold text-slate-900">
                  {formatPrice(item.price * item.quantity)}
                </p>

                <button
                  type="button"
                  onClick={() => dispatch(removeFromCart(item.id))}
                  className="cursor-pointer text-xs font-medium text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-4 text-xl font-bold text-slate-900">
            Order Summary
          </h2>

          <div className="mb-3 flex justify-between text-sm text-slate-600">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <div className="mb-3 flex justify-between text-sm text-slate-600">
            <span>Shipping</span>
            <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
          </div>

          <hr className="my-4 border-slate-200" />

          <div className="mb-4 flex justify-between text-lg font-extrabold text-slate-900">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>

          {subtotal < FREE_SHIPPING_THRESHOLD && (
            <p className="mb-4 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">
              Add {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for
              free shipping.
            </p>
          )}

          <button
            type="button"
            onClick={() => navigate("/checkout")}
            className="w-full cursor-pointer rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Proceed to Checkout
          </button>
        </aside>
      </div>
    </div>
  );
}

export default Cart;
