import { useState } from "react";
import { useProducts } from "../context/ProductContext";

function AdminCategories() {
  const { categories, products, addCategory, updateCategory, deleteCategory } =
    useProducts();

  const [categoryName, setCategoryName] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const result = editingCategory
      ? updateCategory(editingCategory, categoryName)
      : addCategory(categoryName);

    setMessage(result.message);

    if (result.success) {
      setCategoryName("");
      setEditingCategory(null);
    }
  }

  function handleEdit(category) {
    setEditingCategory(category._id);
    setCategoryName(category.name);
    setMessage("");
  }

  function handleDelete(category) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`,
    );

    if (!confirmed) return;

    const result = deleteCategory(category._id);
    setMessage(result.message);
  }

  function cancelEdit() {
    setEditingCategory(null);
    setCategoryName("");
    setMessage("");
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Category Management</h1>
        <p className="text-sm text-slate-500 mt-1">
          Create and manage your store categories.
        </p>
      </div>

      {/* ADD / EDIT FORM */}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-5 mb-6"
      >
        <h2 className="font-semibold text-lg mb-4">
          {editingCategory ? "Edit Category" : "Add New Category"}
        </h2>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Enter category name"
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
            className="flex-1 border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
          >
            {editingCategory ? "Save Changes" : "Add Category"}
          </button>

          {editingCategory && (
            <button
              type="button"
              onClick={cancelEdit}
              className="border border-slate-300 px-5 py-3 rounded-lg"
            >
              Cancel
            </button>
          )}
        </div>

        {message && <p className="text-sm mt-3 text-slate-600">{message}</p>}
      </form>

      {/* CATEGORY TABLE */}

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full min-w-137.5 text-left">
          <thead className="bg-slate-100 text-slate-600 text-sm">
            <tr>
              <th className="p-4">Category Name</th>
              <th className="p-4">Products</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {categories.map((category) => {
              const productCount = products.filter((product) => {
                const productCategoryId =
                  product.category?._id ?? product.category;

                return String(productCategoryId) === String(category._id);
              }).length;

              return (
                <tr key={category.name} className="border-t border-slate-200">
                  <td className="p-4 font-medium">{category.name}</td>

                  <td className="p-4">{productCount}</td>

                  <td className="p-4">
                    <div className="flex gap-4">
                      <button
                        onClick={() => handleEdit(category.name)}
                        className="text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(category.name)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {categories.length === 0 && (
              <tr>
                <td colSpan="3" className="text-center p-8 text-slate-500">
                  No categories available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminCategories;
