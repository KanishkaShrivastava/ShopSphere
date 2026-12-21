import { useEffect, useState } from "react";
import api from "../../api/v1/axios";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/admin/users");

        const userData = response.data?.data ?? [];

        setUsers(Array.isArray(userData) ? userData : []);

        setUsers(Array.isArray(userData) ? userData : []);
      } catch (error) {
        console.error("Error fetching users:", error);

        setError(
          error.response?.data?.message ||
          "Unable to load registered users."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">
          Users Management
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          View and manage registered users.
        </p>
      </div>

      {/* Total Users */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">
        <h2 className="text-sm text-slate-500">
          Total Registered Users
        </h2>

        <p className="text-3xl font-bold text-blue-600 mt-2">
          {loading ? "..." : users.length}
        </p>
      </div>

      {/* Error */}
      {error && (
        <p className="text-red-500 mb-4">{error}</p>
      )}

      {/* Users Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-100 text-slate-600 text-sm">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Registered On</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={4}
                  className="text-center p-8 text-slate-500"
                >
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="text-center p-8 text-slate-500"
                >
                  {error || "No registered users found."}
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr
                  key={user._id}
                  className="border-t border-slate-200"
                >
                  <td className="p-4 font-medium">
                    {user.name || "Unknown"}
                  </td>

                  <td className="p-4">
                    {user.email || "N/A"}
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        user.role === "admin"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {user.role || "customer"}
                    </span>
                  </td>

                  <td className="p-4">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString(
                          "en-IN"
                        )
                      : "N/A"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminUsers;