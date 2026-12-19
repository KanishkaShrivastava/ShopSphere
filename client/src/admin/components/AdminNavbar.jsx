
function AdminNavbar() {
  return (
    <header className="h-20 bg-white border-b border-slate-200 px-6 flex items-center justify-between">

      <div>
        <h2 className="text-lg font-semibold">
          Admin Panel
        </h2>
        <p className="text-sm text-slate-500">
          Manage your ShopSphere store
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="font-semibold text-sm">Administrator</p>
          <p className="text-xs text-slate-500">Store Manager</p>
        </div>

        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
          A
        </div>
      </div>

    </header>
  );
}

export default AdminNavbar;
