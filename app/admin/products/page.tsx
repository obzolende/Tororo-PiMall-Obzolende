"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  description: string;
  sku: string | null;
  price: string;
  piPrice: string | null;
  quantity: number;
  image: string | null;
  featured: boolean;
  active: boolean;
  createdAt: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadProducts() {
    try {
      const res = await fetch("/api/admin/products");

      if (!res.ok) {
        throw new Error("Failed to load products");
      }

      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error(error);
      alert("Unable to load products.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function deleteProduct(id: string) {
    if (!confirm("Delete this product?")) return;

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Delete failed");
      }

      setProducts((prev) => prev.filter((p) => p.id !== id));

      alert("Product deleted successfully.");
    } catch (error) {
      console.error(error);
      alert("Unable to delete product.");
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-lg font-semibold">
        Loading products...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            Product Management
          </h1>

          <p className="text-gray-500">
            Manage marketplace products.
          </p>
        </div>

        <Link
          href="/admin/products/create"
          className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
        >
          + Create Product
        </Link>
      </div>

      <div className="overflow-x-auto border rounded-xl">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>
              <th className="text-left p-4">Product</th>
              <th className="text-left p-4">SKU</th>
              <th className="text-left p-4">Price</th>
              <th className="text-left p-4">Pi Price</th>
              <th className="text-left p-4">Quantity</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Featured</th>
              <th className="text-center p-4">Actions</th>
            </tr>

          </thead>

          <tbody>

            {products.length === 0 ? (

              <tr>
                <td
                  colSpan={8}
                  className="text-center py-10 text-gray-500"
                >
                  No products found.
                </td>
              </tr>

            ) : (

              products.map((product) => (

                <tr
                  key={product.id}
                  className="border-t"
                >

                  <td className="p-4 font-medium">
                    {product.name}
                  </td>

                  <td className="p-4">
                    {product.sku ?? "-"}
                  </td>

                  <td className="p-4">
                    UGX {product.price}
                  </td>

                  <td className="p-4">
                    {product.piPrice ?? "-"}
                  </td>

                  <td className="p-4">
                    {product.quantity}
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        product.active
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {product.active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="p-4">
                    {product.featured ? "⭐ Yes" : "No"}
                  </td>

                  <td className="p-4">

                    <div className="flex justify-center gap-3">

                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
                      >
                        Edit
                      </Link>

                      <button
                        onClick={() => deleteProduct(product.id)}
                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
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

    </div>
  );
}