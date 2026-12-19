
import { useState } from "react";
import { Link } from "react-router-dom";
import { useProducts } from "../context/ProductContext";

function AdminProducts() {
  const { products, deleteProduct } = useProducts();
  const [search, setSearch] = useState("");

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (confirmed) {
      deleteProduct(id);
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Product Management</h1>
          <p className="text-slate-500 text-sm mt-1">
            Manage your store products.
          </p>
        </div>

        <Link
          to="/admin/products/add"
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-center"
        >
          + Add Product
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-5">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left min-w-187.5">
          <thead className="bg-slate-100 text-slate-600 text-sm">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Rating</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredProducts.map((product) => (
              <tr key={product.id} className="border-t border-slate-200">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />

                    <span className="font-medium">
                      {product.name}
                    </span>
                  </div>
                </td>

                <td className="p-4">{product.category?.name}</td>

                <td className="p-4 font-medium">
                  ₹{product.price.toLocaleString("en-IN")}
                </td>

                <td className="p-4">
                  ⭐ {product.rating}
                </td>

                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/admin/products/edit/${product.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      Edit
                    </Link>

                    <button
                      onClick={() => handleDelete(product.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredProducts.length === 0 && (
          <p className="text-center text-slate-500 py-10">
            No products found.
          </p>
        )}
      </div>

      <p className="text-sm text-slate-500 mt-4">
        Showing {filteredProducts.length} of {products.length} products
      </p>
    </div>
  );
}

export default AdminProducts;
