import { Link, NavLink } from "react-router-dom";

const menuItems = [
  { name: "Dashboard", path: "/admin", icon: "📊" },
  { name: "Products", path: "/admin/products", icon: "📦" },
  { name: "Categories", path: "/admin/categories", icon: "🏷️" },
  { name: "Orders", path: "/admin/orders", icon: "🛒" },
  { name: "Users", path: "/admin/users", icon: "👥" },
];

function AdminSidebar() {
  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white p-5 flex flex-col">
      <h2 className="text-2xl font-bold mb-10">
        ShopSphere
        <span className="block text-sm text-blue-400 font-medium">
          Admin Panel
        </span>
      </h2>

      <nav className="space-y-2 flex-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/admin"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`
            }
          >
            <span>{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <Link
        to="/"
        className="mt-6 flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
      >
        ← Back to Store
      </Link>
    </aside>
  );
}

export default AdminSidebar;
