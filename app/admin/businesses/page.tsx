
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface Business {
  id: string;
  name: string;
  description?: string;
  category: string;
  registrationNo?: string;
  taxId?: string;
  phone: string;
  email?: string | null;
  website?: string;
  logo?: string;
  verified: boolean;
  active: boolean;
  status: "PENDING" | "ACTIVE" | "SUSPENDED" | "CLOSED";
  createdAt: string;
  owner?: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    email: string | null;
  };
}

export default function BusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBusinesses = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/admin/businesses", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to load businesses.");
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid business data received.");
      }

      console.log("Businesses loaded:", data.length);

      setBusinesses(data);
    } catch (err) {
      console.error("Fetch businesses error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load businesses."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBusinesses();
  }, [fetchBusinesses]);

  async function deleteBusiness(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this business?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/admin/businesses/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete business."
        );
      }

      await fetchBusinesses();

      alert("Business deleted successfully.");
    } catch (err) {
      console.error("Delete business error:", err);

      alert(
        err instanceof Error
          ? err.message
          : "Unable to delete business."
      );
    }
  }

  async function verifyBusiness(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to verify this business?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/admin/businesses/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            verified: true,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to verify business."
        );
      }

      await fetchBusinesses();

      alert("Business verification updated successfully.");
    } catch (err) {
      console.error("Verify business error:", err);

      alert(
        err instanceof Error
          ? err.message
          : "Unable to verify business."
      );
    }
  }

async function changeBusinessStatus(
  id: string,
  status: "ACTIVE" | "SUSPENDED" | "CLOSED"
) {
  const messages = {
    ACTIVE: "Reactivate this business?",
    SUSPENDED: "Suspend this business?",
    CLOSED: "Close this business?",
  };

  const confirmed = window.confirm(messages[status]);

  if (!confirmed) return;

  try {
    const response = await fetch(
      `/api/admin/businesses/${id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to change business status."
      );
    }

    await fetchBusinesses();

    alert(data.message || "Business status updated successfully.");
  } catch (err) {
    console.error("Change business status error:", err);

    alert(
      err instanceof Error
        ? err.message
        : "Unable to change business status."
    );
  }
}

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">
            Business Management
          </h1>

          <p className="text-gray-500 mt-1">
            Manage registered businesses and their owners.
          </p>
        </div>

        <Link
          href="/admin/businesses/create"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + New Business
        </Link>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-6">Loading businesses...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-3 text-left">
                  Name
                </th>

                <th className="border p-3 text-left">
                  Business Owner (Seller)
                </th>

                <th className="border p-3 text-left">
                  Category
                </th>

                <th className="border p-3 text-left">
                  Phone
                </th>

                <th className="border p-3 text-left">
                  Email
                </th>

                <th className="border p-3 text-center">
                  Verified
                </th>

                <th className="border p-3 text-center">
                  Active
                </th>

                <th className="border p-3 text-center">
  Business Status
</th>

                <th className="border p-3 text-center">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {businesses.length === 0 ? (
                <tr>
                  <td
                   colSpan={9}
                    className="border p-6 text-center text-gray-500"
                  >
                    No businesses found.
                  </td>
                </tr>
              ) : (
                businesses.map((business) => (
                  <tr key={business.id}>
                    <td className="border p-3">
                      {business.name}
                    </td>

                    <td className="border p-3">
                      {business.owner
                        ? `${business.owner.firstName} ${business.owner.lastName} (@${business.owner.username})`
                        : "Unknown"}
                    </td>

                    <td className="border p-3">
                      {business.category}
                    </td>

                    <td className="border p-3">
                      {business.phone}
                    </td>

                    <td className="border p-3">
                      {business.email || "-"}
                    </td>

                    <td className="border p-3 text-center">
                      {business.verified ? "Yes" : "No"}
                    </td>

                    <td className="border p-3 text-center">
                      {business.active ? "Yes" : "No"}
                    </td>

<td className="border p-3 text-center">
  <span
    className={`px-2 py-1 rounded text-sm font-semibold ${
      business.status === "ACTIVE"
        ? "bg-green-100 text-green-700"
        : business.status === "PENDING"
          ? "bg-yellow-100 text-yellow-700"
          : "bg-red-100 text-red-700"
    }`}
  >
    {business.status}
  </span>
</td>

                    <td className="border p-3">
                      <div className="flex justify-center gap-2 flex-wrap">
                        <Link
                          href={`/admin/businesses/${business.id}/edit`}
                          className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                        >
                          Edit
                        </Link>

                       {business.status === "ACTIVE" ? (
  <button
    type="button"
    onClick={async () => {
      const confirmed = window.confirm(
        `Remove approval from ${business.name}? It will become pending and inactive.`
      );

      if (!confirmed) return;

      try {
        const response = await fetch(
          `/api/admin/businesses/${business.id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              verified: false,
            }),
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to remove approval."
          );
        }

        await fetchBusinesses();
        alert("Business approval removed successfully.");
      } catch (err) {
        alert(
          err instanceof Error
            ? err.message
            : "Unable to remove approval."
        );
      }
    }}
    className="bg-orange-600 text-white px-3 py-1 rounded hover:bg-orange-700"
  >
    Remove Approval
  </button>
) : business.status === "PENDING" ? (
  <button
    type="button"
    onClick={() => verifyBusiness(business.id)}
    className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
  >
    Approve
  </button>
) : null}

{business.status !== "SUSPENDED" &&
  business.status !== "CLOSED" && (
    <button
      type="button"
      onClick={() =>
        changeBusinessStatus(business.id, "SUSPENDED")
      }
      className="bg-orange-600 text-white px-3 py-1 rounded hover:bg-orange-700"
    >
      Suspend
    </button>
  )}

{business.status !== "CLOSED" && (
  <button
    type="button"
    onClick={() =>
      changeBusinessStatus(business.id, "CLOSED")
    }
    className="bg-gray-700 text-white px-3 py-1 rounded hover:bg-gray-800"
  >
    Close
  </button>
)}

{(business.status === "SUSPENDED" ||
  business.status === "CLOSED") && (
  <button
    type="button"
    onClick={() =>
      changeBusinessStatus(business.id, "ACTIVE")
    }
    className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
  >
    Reactivate
  </button>
)}

                        <button
                          type="button"
                          onClick={() =>
                            deleteBusiness(business.id)
                          }
                          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
