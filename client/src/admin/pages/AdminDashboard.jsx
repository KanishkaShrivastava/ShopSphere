import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import api from "../../api/v1/axios";
import { useProducts } from "../context/ProductContext";
import { selectCurrentUser } from "../../features/auth/authSlice";
import { selectOrders } from "../../features/orders/ordersSlice";
import { formatPrice } from "../../utils/formatPrice";
import StatCard from "../components/StatCard";

function AdminDashboard() {
  const { products, categories } = useProducts();
  const user = useSelector(selectCurrentUser);
  const localOrders = useSelector(selectOrders);
  const [serverOrders, setServerOrders] = useState(null);

  useEffect(() => {
    let active = true;
    if (user?.role !== "admin") return;

    api
      .get("/orders/admin/all")
      .then((res) => {
        if (active) setServerOrders(res.data?.orders || []);
      })
      .catch(() => {
        // Fall back to local orders if unauthorized or offline
      });

    return () => {
      active = false;
    };
  }, [user]);

  const orders = serverOrders ?? localOrders;
  const totalSales = orders.reduce(
    (sum, o) => sum + (o.totalAmount ?? o.total ?? 0),
    0
  );

  const stats = [
    { title: "Total Sales", value: formatPrice(totalSales), icon: "💰" },
    { title: "Total Orders", value: String(orders.length), icon: "🛒" },
    { title: "Total Products", value: String(products.length), icon: "📦" },
    { title: "Categories", value: String(categories.length), icon: "🏷️" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Dashboard Overview</h1>
      <p className="text-slate-500 mb-8">
        Welcome to your ShopSphere administration dashboard.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
          />
        ))}
      </div>
    </div>
  );
}

export default AdminDashboard;
