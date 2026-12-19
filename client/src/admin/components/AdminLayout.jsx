
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminNavbar from "./AdminNavbar";

function AdminLayout() {
  return (
    <div className="min-h-screen flex bg-slate-100">

      {/* ADMIN SIDEBAR */}
      <AdminSidebar />

      {/* MAIN CONTENT */}
      <div className="flex-1 min-w-0">

        <AdminNavbar />

        <main className="p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default AdminLayout;
