import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";
import { ProductProvider } from "./admin/context/ProductContext";

function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  useEffect(() => {
    document.title = isAdminRoute
      ? "ShopSphere — Admin Panel"
      : "ShopSphere — Online Store";
  }, [isAdminRoute]);

  return (
    <ProductProvider>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        {!isAdminRoute && <Navbar />}

        <main className="flex-1">
          <AppRoutes />
        </main>

        {!isAdminRoute && (
          <footer className="mt-14 border-t border-slate-200 bg-white py-7 px-[7%] text-center text-sm text-slate-500">
            <p>
              © {new Date().getFullYear()} ShopSphere. All rights reserved.
            </p>
          </footer>
        )}
      </div>
    </ProductProvider>
  );
}

export default App;
