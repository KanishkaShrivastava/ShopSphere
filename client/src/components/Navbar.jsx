import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { selectCartCount,clearCart } from "../features/cart/cartSlice";
import { logout, logoutUser, selectCurrentUser } from "../features/auth/authSlice";

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartCount = useSelector(selectCartCount);
  const user = useSelector(selectCurrentUser);

 const handleLogout = async () => {
  try {
    await logoutUser();

    dispatch(logout());
    dispatch(clearCart());

    navigate("/", { replace: true });
  } catch (error) {
    console.error("Logout failed:", error);
  }
};

  const navLinkClass = ({ isActive }) =>
    `relative py-1.5 text-[15px] font-medium transition-colors ${
      isActive
        ? "text-blue-600 font-semibold after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-blue-600"
        : "text-slate-600 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-[4%] py-4 backdrop-blur-md sm:px-[7%]">
      <h2>
        <Link
          to="/"
          className="text-2xl font-extrabold tracking-tight text-blue-600"
        >
          ShopSphere
        </Link>
      </h2>

      <nav
        className="flex flex-wrap items-center gap-5 sm:gap-6"
        aria-label="Main navigation"
      >
        <NavLink to="/" end className={navLinkClass}> Home </NavLink>

        <NavLink to="/products" className={navLinkClass}> Products </NavLink>

        <NavLink to="/cart"
          className={({ isActive }) =>
            `${navLinkClass({ isActive })} inline-flex items-center gap-1.5`
          }
        >
          <span>Cart</span>
          {cartCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-bold text-white">
              {cartCount}
            </span>
          )}
        </NavLink>
        {user ? (
          <>
            <NavLink to="/orders" className={navLinkClass}>
              Orders
            </NavLink>
            {user.role === "admin" && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            )}
            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
              Hi, {user.name || user.username}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={navLinkClass}> Login </NavLink>
            <NavLink to="/register" className={navLinkClass}> Register </NavLink>
          </>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
