"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Boxes,
  Package,
  RotateCcw,
  Store,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface DeletedProduct {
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

export default function DeletedProductsPage() {
  const [products, setProducts] = useState<
    DeletedProduct[]
  >([]);

  const [loading, setLoading] = useState(true);

  const [restoringId, setRestoringId] =
    useState<string | null>(null);

  useEffect(() => {
    loadDeletedProducts();
  }, []);

  async function loadDeletedProducts() {
    try {
      const response = await fetch(
        "/api/seller-center/products/deleted"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Unable to load deleted products."
        );
      }

      setProducts(
        Array.isArray(data) ? data : []
      );
    } catch (error) {
      console.error(
        "Deleted Products Error:",
        error
      );

      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleRestore(id: string) {
    const confirmed = window.confirm(
      "Restore this product? It will become active again."
    );

    if (!confirmed) {
      return;
    }

    setRestoringId(id);

    try {
      const response = await fetch(
        `/api/seller-center/products/${id}`,
        {
          method: "PATCH",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Unable to restore product."
        );
      }

      setProducts((currentProducts) =>
        currentProducts.filter(
          (product) => product.id !== id
        )
      );

      alert("Product restored successfully.");
    } catch (error) {
      console.error(
        "Restore Product Error:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Unable to restore product."
      );
    } finally {
      setRestoringId(null);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-xl font-semibold">
          Loading Deleted Products...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50">
      <div className="container mx-auto px-4 py-8">

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

          <div>
            <div className="flex items-center gap-3">
              <Boxes className="w-10 h-10 text-orange-600" />

              <h1 className="text-4xl font-bold">
                Deleted Products
              </h1>
            </div>

            <p className="mt-2 text-gray-600">
              Restore products that you previously deleted.
            </p>
          </div>

          <div className="flex gap-3">
            <Link href="/seller-center">
              <Button variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Seller Center
              </Button>
            </Link>

            <Link href="/seller-center/products">
              <Button variant="outline">
                <Package className="w-4 h-4 mr-2" />
                My Products
              </Button>
            </Link>
          </div>

        </div>

        <div className="mb-6">
          <Card>
            <CardContent className="p-6">

              <div className="flex items-center gap-4">

                <div className="rounded-full bg-orange-100 p-4">
                  <Boxes className="w-8 h-8 text-orange-600" />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Deleted Products
                  </p>

                  <p className="text-3xl font-bold">
                    {products.length}
                  </p>
                </div>

              </div>

            </CardContent>
          </Card>
        </div>

        {products.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">

              <Boxes className="w-16 h-16 mx-auto mb-4 text-gray-400" />

              <h2 className="text-2xl font-bold">
                No Deleted Products
              </h2>

              <p className="mt-2 text-gray-500">
                You do not have any deleted products.
              </p>

              <Link href="/seller-center/products">
                <Button className="mt-6">
                  <Package className="w-4 h-4 mr-2" />
                  Back to My Products
                </Button>
              </Link>

            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

            {products.map((product) => (
              <Card
                key={product.id}
                className="overflow-hidden shadow-md"
              >

                <div className="h-48 bg-gray-100 flex items-center justify-center">

                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Package className="w-20 h-20 text-gray-400" />
                  )}

                </div>

                <CardHeader>

                  <div className="flex items-start justify-between gap-3">

                    <div>
                      <CardTitle className="text-xl">
                        {product.name}
                      </CardTitle>

                      <p className="mt-1 text-sm text-gray-500">
                        {product.category?.name ||
                          "Uncategorized"}
                      </p>
                    </div>

                    <span className="rounded-full bg-red-100 text-red-700 px-3 py-1 text-xs font-semibold">
                      Deleted
                    </span>

                  </div>

                </CardHeader>

                <CardContent>

                  <p className="text-sm text-gray-600 line-clamp-3">
                    {product.description}
                  </p>

                  <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                    <Store className="w-4 h-4" />

                    <span>
                      {product.business?.name ||
                        "My Business"}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">

                    <div className="rounded-lg bg-gray-50 p-3">

                      <p className="text-xs text-gray-500">
                        UGX Price
                      </p>

                      <p className="font-bold">
                        UGX{" "}
                        {product.price != null
                          ? Number(
                              product.price
                            ).toLocaleString()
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
                          ? Number(
                              product.piPrice
                            ).toFixed(2)
                          : "0.00"}
                      </p>

                    </div>

                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-lg border p-3">

                    <span className="text-sm text-gray-500">
                      Stock
                    </span>

                    <span className="font-bold text-gray-700">
                      {product.quantity}
                    </span>

                  </div>

                  <Button
                    className="mt-5 w-full"
                    disabled={
                      restoringId === product.id
                    }
                    onClick={() =>
                      handleRestore(product.id)
                    }
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />

                    {restoringId === product.id
                      ? "Restoring..."
                      : "Restore Product"}
                  </Button>

                </CardContent>
              </Card>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}