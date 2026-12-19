import { useEffect, useState } from "react";
import api from "../../api/axios";
import { formatPrice } from "../../utils/formatPrice";

const ORDER_STATUSES = ["processing", "shipped", "delivered", "cancelled"];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.get("/orders/admin/all");
        if (active) setOrders(res.data?.orders || []);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Sign in with an admin account to view and manage all orders."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrders();
    return () => {
      active = false;
    };
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await api.patch(`/orders/admin/${orderId}/status`, {
        orderStatus: newStatus,
      });
      const updated = res.data?.order;
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, ...updated } : o))
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update order status.");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Orders Management</h1>
      <p className="text-slate-500 mb-6">View and manage customer orders.</p>

      {error && (
        <p className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-slate-500 py-10">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
          No orders found.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left min-w-[720px]">
            <thead className="bg-slate-100 text-slate-600 text-sm">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Items</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-t border-slate-200">
                  <td className="p-4 font-mono text-xs text-slate-700">
                    {order._id}
                  </td>
                  <td className="p-4 text-sm">
                    <div className="font-medium text-slate-900">
                      {order.user?.name || order.shippingAddress?.fullName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {order.user?.email || ""}
                    </div>
                  </td>
                  <td className="p-4 text-sm text-slate-600">
                    {order.items?.length || 0} item(s)
                  </td>
                  <td className="p-4 font-semibold text-slate-900">
                    {formatPrice(order.totalAmount)}
                  </td>
                  <td className="p-4">
                    <select
                      value={order.orderStatus}
                      disabled={
                        order.orderStatus === "delivered" ||
                        order.orderStatus === "cancelled"
                      }
                      onChange={(e) =>
                        handleStatusChange(order._id, e.target.value)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm capitalize disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      <option value="pending" disabled>
                        pending
                      </option>
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
