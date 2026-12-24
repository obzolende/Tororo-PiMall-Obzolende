
"use client";

import { useCallback, useEffect, useState } from "react";

interface Seller {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  status: "ACTIVE" | "PENDING" | "SUSPENDED" | "BANNED";
  createdAt: string;
}

type AdminRole = "ADMIN" | "SUPER_ADMIN";

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busySellerId, setBusySellerId] = useState<string | null>(null);

  const fetchSellers = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/admin/sellers", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load sellers.");
      }

      if (!Array.isArray(data.sellers)) {
        throw new Error("Invalid seller data received.");
      }

      setSellers(data.sellers);

      if (
        data.adminRole === "ADMIN" ||
        data.adminRole === "SUPER_ADMIN"
      ) {
        setAdminRole(data.adminRole);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load sellers."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSellers();
  }, [fetchSellers]);

  const updateSellerStatus = async (
    seller: Seller,
    newStatus: Seller["status"]
  ) => {
    let reason = "";

    if (newStatus === "SUSPENDED" || newStatus === "BANNED") {
      const enteredReason = window.prompt(
        `Enter the reason for ${newStatus.toLowerCase()} seller @${seller.username}:`
      );

      if (enteredReason === null) return;

      reason = enteredReason.trim();

      if (reason.length < 10 || reason.length > 500) {
        window.alert("Please enter a reason between 10 and 500 characters.");
        return;
      }
    }

    const confirmed = window.confirm(
      `Are you sure you want to change @${seller.username} from ${seller.status} to ${newStatus}?`
    );

    if (!confirmed) return;

    try {
      setBusySellerId(seller.id);
      setError("");

      const response = await fetch(`/api/admin/sellers/${seller.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, reason }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update seller.");
      }

      await fetchSellers();
      window.alert(data.message || "Seller account updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update seller."
      );
    } finally {
      setBusySellerId(null);
    }
  };

  const statusStyle = (status: Seller["status"]) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-100 text-green-700";
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "SUSPENDED":
        return "bg-orange-100 text-orange-700";
      case "BANNED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Seller Management</h1>
          <p className="text-gray-500 mt-1">
            Review and manage marketplace seller accounts.
          </p>
          {adminRole && (
            <p className="text-sm mt-2 text-gray-600">
              Administrator role: <strong>{adminRole}</strong>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={fetchSellers}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Refresh Sellers
        </button>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-6">Loading sellers...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white border rounded-lg p-4">
              <p className="text-gray-500 text-sm">Total Sellers</p>
              <p className="text-2xl font-bold">{sellers.length}</p>
            </div>

            <div className="bg-white border rounded-lg p-4">
              <p className="text-gray-500 text-sm">Active Sellers</p>
              <p className="text-2xl font-bold text-green-600">
                {sellers.filter((seller) => seller.status === "ACTIVE").length}
              </p>
            </div>

            <div className="bg-white border rounded-lg p-4">
              <p className="text-gray-500 text-sm">Pending Sellers</p>
              <p className="text-2xl font-bold text-yellow-600">
                {sellers.filter((seller) => seller.status === "PENDING").length}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto bg-white border rounded-lg">
            <table className="w-full border-collapse">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-3 text-left">Seller</th>
                  <th className="border p-3 text-left">Username</th>
                  <th className="border p-3 text-left">Email</th>
                  <th className="border p-3 text-left">Phone</th>
                  <th className="border p-3 text-center">Status</th>
                  <th className="border p-3 text-left">Registered</th>
                  <th className="border p-3 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {sellers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="border p-6 text-center text-gray-500">
                      No seller accounts found.
                    </td>
                  </tr>
                ) : (
                  sellers.map((seller) => (
                    <tr key={seller.id}>
                      <td className="border p-3">
                        {seller.firstName} {seller.lastName}
                      </td>
                      <td className="border p-3">@{seller.username}</td>
                      <td className="border p-3">{seller.email || "-"}</td>
                      <td className="border p-3">{seller.phone || "-"}</td>
                      <td className="border p-3 text-center">
                        <span className={`px-2 py-1 rounded text-sm font-semibold ${statusStyle(seller.status)}`}>
                          {seller.status}
                        </span>
                      </td>
                      <td className="border p-3">
                        {new Date(seller.createdAt).toLocaleDateString()}
                      </td>
                      <td className="border p-3">
                        <div className="flex flex-wrap gap-2">
                          {seller.status === "PENDING" && (
                            <button
                              type="button"
                              disabled={busySellerId === seller.id}
                              onClick={() => updateSellerStatus(seller, "ACTIVE")}
                              className="bg-green-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                            >
                              Activate
                            </button>
                          )}

                          {seller.status === "ACTIVE" && (
                            <button
                              type="button"
                              disabled={busySellerId === seller.id}
                              onClick={() => updateSellerStatus(seller, "SUSPENDED")}
                              className="bg-orange-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                            >
                              Suspend
                            </button>
                          )}

                          {seller.status === "SUSPENDED" && (
                            <button
                              type="button"
                              disabled={busySellerId === seller.id}
                              onClick={() => updateSellerStatus(seller, "ACTIVE")}
                              className="bg-green-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                            >
                              Reactivate
                            </button>
                          )}

                          {adminRole === "SUPER_ADMIN" &&
                            seller.status !== "BANNED" && (
                              <button
                                type="button"
                                disabled={busySellerId === seller.id}
                                onClick={() => updateSellerStatus(seller, "BANNED")}
                                className="bg-red-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                              >
                                Ban
                              </button>
                            )}

                          {adminRole === "SUPER_ADMIN" &&
                            seller.status === "BANNED" && (
                              <button
                                type="button"
                                disabled={busySellerId === seller.id}
                                onClick={() => updateSellerStatus(seller, "ACTIVE")}
                                className="bg-green-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
                              >
                                Unban
                              </button>
                            )}

                          {busySellerId === seller.id && (
                            <span className="text-sm text-gray-500">
                              Updating...
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
