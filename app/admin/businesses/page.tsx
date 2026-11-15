"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Business {
  id: string;
  name: string;
  description?: string;
  category: string;
  registrationNo?: string;
  taxId?: string;
  phone: string;
  email?: string;
  website?: string;
  logo?: string;
  verified: boolean;
  active: boolean;
  createdAt: string;
}

export default function BusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBusinesses();
  }, []);

  async function fetchBusinesses() {
    try {
      const response = await fetch("/api/admin/businesses");

      if (!response.ok) {
        throw new Error("Failed to load businesses.");
      }

      const data = await response.json();
      setBusinesses(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function deleteBusiness(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this business?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/admin/businesses/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete business.");
      }

      fetchBusinesses();
    } catch (error) {
      console.error(error);
      alert("Unable to delete business.");
    }
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">
            Business Management
          </h1>

          <p className="text-gray-500 mt-1">
            Manage registered businesses.
          </p>
        </div>

        <Link
          href="/admin/businesses/create"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + New Business
        </Link>
      </div>

      {loading ? (
        <p>Loading businesses...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-3 text-left">
                  Name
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
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
  {businesses.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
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

                    <td className="border p-3">
                      <div className="flex justify-center gap-2">

  <Link
    href={`/admin/businesses/${business.id}/edit`}
    className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
  >
    Edit
  </Link>

  {!business.verified && (
    <button
      onClick={async () => {
        const confirmed = window.confirm(
          "Verify this business?"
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
                verified: true,
              }),
            }
          );

          if (!response.ok) {
            throw new Error(
              "Failed to verify business."
            );
          }

          fetchBusinesses();
        } catch (error) {
          console.error(error);
          alert("Unable to verify business.");
        }
      }}
      className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
    >
      Verify
    </button>
  )}

  <button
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