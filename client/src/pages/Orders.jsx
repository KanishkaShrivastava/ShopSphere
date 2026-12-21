import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../api/v1/axios";
import { selectCurrentUser } from "../features/auth/authSlice";
import { selectOrders } from "../features/orders/ordersSlice";
import { formatPrice } from "../utils/formatPrice";

function Orders() {
  const user = useSelector(selectCurrentUser);
  const localOrders = useSelector(selectOrders);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchOrders = async () => {
      if (!user) {
        setOrders(localOrders);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        const response = await api.get("/orders/my-orders");
        if (!active) return;
        setOrders(response.data?.orders || []);
      } catch (err) {
        if (!active) return;
        setError(
          err.response?.data?.message || "Unable to load orders from server."
        );
        setOrders(localOrders);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrders();
    return () => {
      active = false;
    };
  }, [user, localOrders]);

  if (loading) {
    return (
      <h2 className="py-20 text-center text-xl font-medium text-slate-500">
        Loading your orders...
      </h2>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-[7%] py-24 text-center">
        <h1 className="mb-3 text-3xl font-bold tracking-tight text-slate-900">
          No Orders Yet
        </h1>
        <p className="mb-7 text-slate-600">
          {error || "You haven't placed any orders yet."}
        </p>
        <Link
          to="/products"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="px-[4%] py-8 sm:px-[7%] sm:py-10">
      <h1 className="mb-6 text-3xl font-bold tracking-tight text-slate-900">
        Your Orders
      </h1>

      {error && (
        <p className="mb-4 rounded-lg bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-800">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-4">
        {orders.map((order) => {
          const orderId = order._id || order.id;
          const status = order.orderStatus || order.status || "pending";
          const totalAmount = order.totalAmount ?? order.total ?? 0;

          return (
            <div
              key={orderId}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="mb-3.5 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900">Order #{orderId}</h3>
                  <p className="text-xs text-slate-500">
                    Placed on {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold capitalize text-emerald-700">
                  {status}
                </span>
              </div>

              <div className="mb-3.5 space-y-1.5 border-y border-slate-200 py-3">
                {order.items.map((item, idx) => (
                  <div
                    key={item.product || item.id || idx}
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

              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                <span>
                  Ship to: {order.shippingAddress?.fullName},{" "}
                  {order.shippingAddress?.city}
                </span>
                <strong className="text-base text-slate-900">
                  Total: {formatPrice(totalAmount)}
                </strong>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Orders;
