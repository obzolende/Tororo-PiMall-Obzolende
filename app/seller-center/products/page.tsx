
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Boxes,
  Plus,
  Package,
  Store,
  Star,
  Pencil,
  Trash2,
  Eye,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface SellerProduct {
  id: string;
  name: string;
  description: string;
  sku: string | null;
  price: number | string | null;
  piPrice: number | string | null;
  quantity: number;
  image: string | null;
  featured: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  business: {
    id: string;
    name: string;
  };
  category: {
    id: string;
    name: string;
  };
}

export default function SellerProductsPage() {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load seller products.
  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/seller-center/products"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Unable to load seller products."
        );
      }

      setProducts(
        Array.isArray(data) ? data : []
      );
    } catch (err) {
      console.error("Seller Products Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  }

  // Soft-delete a product.
  async function handleDelete(productId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to remove this product from your active listings?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/seller-center/products/${productId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Unable to delete product."
        );
      }

      setProducts((currentProducts) =>
        currentProducts.filter(
          (product) => product.id !== productId
        )
      );
    } catch (err) {
      console.error("Delete product error:", err);

      alert(
        err instanceof Error
          ? err.message
          : "Unable to remove product."
      );
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-xl font-semibold">
          Loading Seller Products...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen p-8 bg-orange-50">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-red-600 mb-5">{error}</p>

          <Button onClick={loadProducts}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const featuredCount = products.filter(
    (product) => product.featured
  ).length;

  const activeCount = products.filter(
    (product) => product.active
  ).length;

  const outOfStockCount = products.filter(
    (product) => product.quantity <= 0
  ).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50">
      <div className="container mx-auto px-4 py-8">

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <Boxes className="w-10 h-10 text-orange-600" />

              <h1 className="text-4xl font-bold">
                My Products
              </h1>
            </div>

            <p className="mt-2 text-gray-600">
              Manage products belonging to your businesses.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/seller-center">
              <Button variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Seller Center
              </Button>
            </Link>

            <Link href="/seller-center/products/create">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
            </Link>
          </div>
        </div>

        {/* Product Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-gray-500">
                Total Products
              </p>
              <p className="text-3xl font-bold mt-2">
                {products.length}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-gray-500">
                Featured Products
              </p>
              <p className="text-3xl font-bold mt-2 text-orange-600">
                {featuredCount}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-gray-500">
                Active Products
              </p>
              <p className="text-3xl font-bold mt-2 text-green-600">
                {activeCount}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-gray-500">
                Out of Stock
              </p>
              <p className="text-3xl font-bold mt-2 text-red-600">
                {outOfStockCount}
              </p>
            </CardContent>
          </Card>

        </div>

        {/* Products */}
        {products.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Boxes className="w-16 h-16 mx-auto mb-4 text-gray-400" />

              <h2 className="text-2xl font-bold">
                No Products Yet
              </h2>

              <p className="mt-2 text-gray-500">
                You have not added any products yet.
              </p>

              <Link href="/seller-center/products/create">
                <Button className="mt-6">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Product
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

            {products.map((product) => (
              <Card
                key={product.id}
                className="overflow-hidden shadow-md hover:shadow-xl transition-shadow"
              >

                {/* Product Image */}
                <div className="relative h-52 bg-gray-100 flex items-center justify-center">

                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Package className="w-20 h-20 text-gray-400" />
                  )}

                  {/* Featured Badge */}
                  {product.featured && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-yellow-400 px-3 py-1 text-xs font-bold text-yellow-950 shadow">
                      <Star className="w-3 h-3 fill-current" />
                      FEATURED
                    </span>
                  )}

                  {/* Active Status */}
                  <span
                    className={`absolute top-3 right-3 rounded-full px-3 py-1 text-xs font-semibold ${
                      product.active
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {product.active ? "Active" : "Inactive"}
                  </span>
                </div>

                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-xl">
                        {product.name}
                      </CardTitle>

                      <p className="mt-1 text-sm text-gray-500">
                        {product.category?.name || "Uncategorized"}
                      </p>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>

                  {/* Description */}
                  <p className="text-sm text-gray-600 line-clamp-3">
                    {product.description}
                  </p>

                  {/* Business */}
                  <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                    <Store className="w-4 h-4" />

                    <span>
                      {product.business?.name || "My Business"}
                    </span>
                  </div>

                  {/* SKU */}
                  {product.sku && (
                    <p className="mt-2 text-xs text-gray-500">
                      SKU: {product.sku}
                    </p>
                  )}

                  {/* Prices */}
                  <div className="mt-4 grid grid-cols-2 gap-3">

                    <div className="rounded-lg bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">
                        UGX Price
                      </p>

                      <p className="font-bold">
                        UGX{" "}
                        {product.price != null
                          ? Number(product.price).toLocaleString()
                          : "0"}
                      </p>
                    </div>

                    <div className="rounded-lg bg-purple-50 p-3">
                      <p className="text-xs text-gray-500">
                        Pi Price
                      </p>

                      <p className="font-bold text-purple-600">
                        π{" "}
                        {product.piPrice != null
                          ? Number(product.piPrice).toFixed(2)
                          : "Not set"}
                      </p>
                    </div>

                  </div>

                  {/* Stock */}
                  <div className="mt-4 flex items-center justify-between rounded-lg border p-3">
                    <span className="text-sm text-gray-500">
                      Available Stock
                    </span>

                    <span
                      className={`font-bold ${
                        product.quantity > 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {product.quantity > 0
                        ? `${product.quantity} units`
                        : "Out of stock"}
                    </span>
                  </div>

                  {/* Product Actions */}
                  <div className="mt-5 grid grid-cols-1 gap-3">

                    <Link
                      href={`/product/${product.id}`}
                      className="w-full"
                    >
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Product
                      </Button>
                    </Link>

                    <Link
                      href={`/seller-center/products/${product.id}/edit`}
                      className="w-full"
                    >
                      <Button
                        type="button"
                        className="w-full"
                      >
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit Product
                      </Button>
                    </Link>

                    <Button
                      type="button"
                      variant="destructive"
                      className="w-full"
                      onClick={() => handleDelete(product.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Remove Product
                    </Button>

                  </div>

                </CardContent>
              </Card>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}
