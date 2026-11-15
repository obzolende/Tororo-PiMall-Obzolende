"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

type Business = {
  id: string;
  name: string;
  verified: boolean;
  status: string;
};

type Category = {
  id: string;
  name: string;
};

export default function CreateProductPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [businessId, setBusinessId] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [piPrice, setPiPrice] = useState("");
  const [quantity, setQuantity] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadFormData() {
      try {
        setLoading(true);
        setError("");

        const [businessResponse, categoryResponse] =
          await Promise.all([
            fetch("/api/seller/businesses", {
              credentials: "include",
              cache: "no-store",
            }),
            fetch("/api/categories", {
              cache: "no-store",
            }),
          ]);

        const businessData = await businessResponse.json();
        const categoryData = await categoryResponse.json();

        if (!businessResponse.ok) {
          throw new Error(
            businessData?.message ||
              "Unable to load your businesses."
          );
        }

        if (!categoryResponse.ok) {
          throw new Error(
            categoryData?.message ||
              "Unable to load categories."
          );
        }

        const loadedBusinesses = Array.isArray(businessData)
          ? businessData
          : [];

        const loadedCategories = Array.isArray(categoryData)
          ? categoryData
          : [];

        setBusinesses(loadedBusinesses);
        setCategories(loadedCategories);

        if (loadedBusinesses.length === 1) {
          setBusinessId(loadedBusinesses[0].id);
        }
      } catch (err) {
        console.error(
          "Create product form loading error:",
          err
        );

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load product form."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadFormData();
  }, []);

  async function saveProduct(event: React.FormEvent) {
    event.preventDefault();

    setError("");

    if (!businessId) {
      setError("Please select your business.");
      return;
    }

    if (!categoryId) {
      setError("Please select a category.");
      return;
    }

    if (!name.trim()) {
      setError("Please enter a product name.");
      return;
    }

    if (!description.trim()) {
      setError("Please enter a product description.");
      return;
    }

    if (!price || Number(price) <= 0) {
      setError("Please enter a valid UGX price.");
      return;
    }

    if (!piPrice || Number(piPrice) <= 0) {
      setError("Please enter a valid Pi price.");
      return;
    }

    if (quantity === "" || Number(quantity) < 0) {
      setError("Please enter a valid quantity.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch("/api/seller/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          businessId,
          categoryId,
          name: name.trim(),
          description: description.trim(),
          price: Number(price),
          piPrice: Number(piPrice),
          quantity: Number(quantity),
          active: true,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to save product."
        );
      }

      alert("Product saved successfully!");

      setName("");
      setDescription("");
      setPrice("");
      setPiPrice("");
      setQuantity("");
      setCategoryId("");
    } catch (err) {
      console.error("Save product error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving the product."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto max-w-3xl px-4 py-8">

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold">
              Add Product
            </h1>

            <p className="text-gray-600 mt-2">
              Add a product to your business.
            </p>
          </div>

          <Link href="/seller/products">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl shadow border p-8">

          {loading ? (
            <div className="py-10 text-center text-gray-500">
              Loading product form...
            </div>
          ) : businesses.length === 0 ? (
            <div className="py-10 text-center">
              <h2 className="text-xl font-semibold">
                No business found
              </h2>

              <p className="text-gray-500 mt-2 mb-6">
                You need an active business before adding
                products.
              </p>

              <Link href="/business-directory/register">
                <Button>
                  Register Business
                </Button>
              </Link>
            </div>
          ) : (
            <form
              onSubmit={saveProduct}
              className="space-y-6"
            >

              {/* Business */}
              <div>
                <label className="block font-medium mb-2">
                  Business
                </label>

                <select
                  value={businessId}
                  onChange={(e) =>
                    setBusinessId(e.target.value)
                  }
                  className="w-full border rounded-lg p-3 bg-white"
                  required
                >
                  <option value="">
                    Select your business
                  </option>

                  {businesses.map((business) => (
                    <option
                      key={business.id}
                      value={business.id}
                    >
                      {business.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Product Name */}
              <div>
                <label className="block font-medium mb-2">
                  Product Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                  className="w-full border rounded-lg p-3"
                  placeholder="Enter product name"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block font-medium mb-2">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) =>
                    setDescription(e.target.value)
                  }
                  className="w-full border rounded-lg p-3"
                  rows={5}
                  placeholder="Describe your product"
                  required
                />
              </div>

              {/* Prices */}
              <div className="grid md:grid-cols-2 gap-6">

                <div>
                  <label className="block font-medium mb-2">
                    Price (UGX)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) =>
                      setPrice(e.target.value)
                    }
                    className="w-full border rounded-lg p-3"
                    placeholder="50000"
                    required
                  />
                </div>

                <div>
                  <label className="block font-medium mb-2">
                    Pi Price
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.00000001"
                    value={piPrice}
                    onChange={(e) =>
                      setPiPrice(e.target.value)
                    }
                    className="w-full border rounded-lg p-3"
                    placeholder="5"
                    required
                  />
                </div>

              </div>

              {/* Quantity + Category */}
              <div className="grid md:grid-cols-2 gap-6">

                <div>
                  <label className="block font-medium mb-2">
                    Quantity
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(e.target.value)
                    }
                    className="w-full border rounded-lg p-3"
                    placeholder="100"
                    required
                  />
                </div>

                <div>
                  <label className="block font-medium mb-2">
                    Category
                  </label>

                  <select
                    value={categoryId}
                    onChange={(e) =>
                      setCategoryId(e.target.value)
                    }
                    className="w-full border rounded-lg p-3 bg-white"
                    required
                  >
                    <option value="">
                      Select category
                    </option>

                    {categories.map((category) => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : "Save Product"}
              </Button>

            </form>
          )}

        </div>
      </div>
    </div>
  );
}