"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Package,
  Plus,
  Pencil,
  Eye,
  EyeOff,
} from "lucide-react";

import { Button } from "@/components/ui/button";

type Product = {
  id: string;
  name: string;
  description: string;
  price: string | number;
  piPrice?: string | number | null;
  quantity: number;
  image?: string | null;
  active: boolean;
  featured: boolean;
  business?: {
    id: string;
    name: string;
  };
  category?: {
    id: string;
    name: string;
  };
};

export default function SellerProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/seller/products", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Unable to load your products."
        );
      }

      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Seller products loading error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold">
              My Products
            </h1>

            <p className="text-gray-600 mt-2">
              Manage all your products.
            </p>
          </div>

          <Link href="/seller-center">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
          </Link>
        </div>

        {/* Add Product */}
        <div className="flex justify-end mb-6">
          <Link href="/seller/products/create">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        {/* Products */}
        <div className="bg-white rounded-xl shadow border overflow-hidden">

          {loading ? (
            <div className="p-10 text-center text-gray-500">
              Loading your products...
            </div>
          ) : products.length === 0 ? (
            <div className="p-10 text-center">
              <Package className="w-12 h-12 mx-auto text-gray-400 mb-4" />

              <h2 className="text-xl font-semibold">
                No products yet
              </h2>

              <p className="text-gray-500 mt-2 mb-6">
                Add your first product to start selling.
              </p>

              <Link href="/seller/products/create">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Product
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">

                <thead className="bg-gray-100">
                  <tr>
                    <th className="text-left p-4">
                      Product
                    </th>

                    <th className="text-left p-4">
                      Business
                    </th>

                    <th className="text-left p-4">
                      Price
                    </th>

                    <th className="text-left p-4">
                      Stock
                    </th>

                    <th className="text-left p-4">
                      Status
                    </th>

                    <th className="text-right p-4">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="border-t hover:bg-gray-50"
                    >
                      {/* Product */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">

                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-12 h-12 rounded-lg object-cover border"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">
                              <Package className="w-6 h-6 text-gray-400" />
                            </div>
                          )}

                          <div>
                            <p className="font-semibold">
                              {product.name}
                            </p>

                            {product.category?.name && (
                              <p className="text-sm text-gray-500">
                                {product.category.name}
                              </p>
                            )}
                          </div>

                        </div>
                      </td>

                      {/* Business */}
                      <td className="p-4">
                        {product.business?.name || "-"}
                      </td>

                      {/* Price */}
                      <td className="p-4">
                        <div className="font-medium">
                          {product.piPrice ?? "-"} Pi
                        </div>

                        <div className="text-sm text-gray-500">
                          {product.price} UGX
                        </div>
                      </td>

                      {/* Stock */}
                      <td className="p-4">
                        <span
                          className={
                            product.quantity > 0
                              ? "text-green-600 font-medium"
                              : "text-red-600 font-medium"
                          }
                        >
                          {product.quantity}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        {product.active ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm">
                            <Eye className="w-3 h-3" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-sm">
                            <EyeOff className="w-3 h-3" />
                            Inactive
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-4">
                        <div className="flex justify-end">
                          <Link
                            href={`/seller/products/${product.id}/edit`}
                          >
                            <Button
                              variant="outline"
                              size="sm"
                            >
                              <Pencil className="w-4 h-4 mr-2" />
                              Edit
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}