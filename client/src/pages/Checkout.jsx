import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import api from "../api/v1/axios";
import {
  clearCart,
  selectCartItems,
  selectCartSubtotal,
} from "../features/cart/cartSlice";
import { selectCurrentUser } from "../features/auth/authSlice";
import { placeOrder } from "../features/orders/ordersSlice";
import { formatPrice } from "../utils/formatPrice";

const FREE_SHIPPING_THRESHOLD = 1000;
const SHIPPING_FEE = 99;

function Checkout() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const user = useSelector(selectCurrentUser);

  const [form, setForm] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    addressLine: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    paymentMethod: "cod",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!user) {
      setError("Please sign in to place your order.");
      return;
    }

    if (
      !form.fullName.trim() ||
      !form.phone.trim() ||
      !form.addressLine.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.postalCode.trim() ||
      !form.country.trim()
    ) {
      setError("Please fill in all shipping details.");
      return;
    }

    try {
      setSubmitting(true);

      // Sync cart items to MongoDB before creating the order
      await api.delete("/cart/clear");
      for (const item of items) {
        await api.post("/cart/items", {
          productId: item.id,
          quantity: item.quantity,
        });
      }

      const response = await api.post("/orders", {
        shippingAddress: {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          addressLine: form.addressLine.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country.trim(),
        },
        paymentMethod: form.paymentMethod,
      });

      const createdOrder = response.data?.order;
      if (createdOrder) {
        dispatch(placeOrder(createdOrder));
      }
      dispatch(clearCart());
      setPlacedOrder(createdOrder || true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to place order. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-xl px-[7%] py-24 text-center">
        <h1 className="mb-3 text-3xl font-bold tracking-tight text-slate-900">
          Order Confirmed!
        </h1>
        <p className="mb-2 text-slate-600">
          Thank you for shopping with ShopSphere. Your order has been saved to
          the database.
        </p>
        {placedOrder._id && (
          <p className="mb-7 text-sm font-medium text-slate-500">
            Order ID: <span className="text-slate-800">{placedOrder._id}</span>
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-3.5">
          <Link
            to="/orders"
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            View Orders
          </Link>
          <Link
            to="/products"
            className="rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-[7%] py-24 text-center">
        <h1 className="mb-3 text-3xl font-bold tracking-tight text-slate-900">
          No Items to Checkout
        </h1>
        <p className="mb-7 text-slate-600">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          to="/products"
          className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-[7%] py-24 text-center">
        <h1 className="mb-3 text-3xl font-bold tracking-tight text-slate-900">
          Sign In to Checkout
        </h1>
        <p className="mb-7 text-slate-600">
          Please sign in or create an account so your order can be placed and
          saved.
        </p>
        <div className="flex flex-wrap justify-center gap-3.5">
          <Link
            to="/login"
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600"
          >
            Register
          </Link>
        </div>
      </div>
    );
  }

  const inputClass =
    "mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15";

  return (
    <div className="px-[4%] py-8 sm:px-[7%] sm:py-10">
      <h1 className="mb-6 text-3xl font-bold tracking-tight text-slate-900">
        Checkout
      </h1>

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1fr_360px]">
        <form
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
          onSubmit={handleSubmit}
        >
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Shipping Information
          </h2>

          {error && (
            <p className="mb-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="mb-4 block text-sm font-semibold text-slate-800">
              Full Name
              <input
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                placeholder="Jane Doe"
                required
                className={inputClass}
              />
            </label>

            <label className="mb-4 block text-sm font-semibold text-slate-800">
              Phone Number
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="9876543210"
                required
                className={inputClass}
              />
            </label>
          </div>

          <label className="mb-4 block text-sm font-semibold text-slate-800">
            Street Address
            <input
              type="text"
              name="addressLine"
              value={form.addressLine}
              onChange={handleChange}
              placeholder="123 MG Road"
              required
              className={inputClass}
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="mb-4 block text-sm font-semibold text-slate-800">
              City
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="Bengaluru"
                required
                className={inputClass}
              />
            </label>

            <label className="mb-4 block text-sm font-semibold text-slate-800">
              State
              <input
                type="text"
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="Karnataka"
                required
                className={inputClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="mb-5 block text-sm font-semibold text-slate-800">
              Postal Code
              <input
                type="text"
                name="postalCode"
                value={form.postalCode}
                onChange={handleChange}
                placeholder="560001"
                required
                className={inputClass}
              />
            </label>

            <label className="mb-5 block text-sm font-semibold text-slate-800">
              Country
              <input
                type="text"
                name="country"
                value={form.country}
                onChange={handleChange}
                placeholder="India"
                required
                className={inputClass}
              />
            </label>
          </div>

          <h2 className="mb-3 text-lg font-bold text-slate-900">
            Payment Method
          </h2>
          <div className="mb-6 flex flex-wrap gap-5">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="radio"
                name="paymentMethod"
                value="cod"
                checked={form.paymentMethod === "cod"}
                onChange={handleChange}
                className="accent-blue-600"
              />
              Cash on Delivery
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            {submitting
              ? "Placing Order..."
              : `Place Order (${formatPrice(total)})`}
          </button>
        </form>

        <aside className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-4 text-xl font-bold text-slate-900">
            Order Summary
          </h2>
          <div className="space-y-2.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between gap-3 text-sm text-slate-600"
              >
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span className="font-medium text-slate-800">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <hr className="my-4 border-slate-200" />
          <div className="mb-2.5 flex justify-between text-sm text-slate-600">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="mb-2.5 flex justify-between text-sm text-slate-600">
            <span>Shipping</span>
            <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
          </div>
          <hr className="my-4 border-slate-200" />
          <div className="flex justify-between text-lg font-extrabold text-slate-900">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Checkout;
