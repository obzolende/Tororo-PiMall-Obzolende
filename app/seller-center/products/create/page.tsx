"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Category {
  id: string;
  name: string;
}

export default function CreateProductPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    categoryId: "",
    price: "",
    piPrice: "",
    quantity: "",
  });

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    try {
      setCategoriesLoading(true);
      setError("");

      const response = await fetch("/api/categories");

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Unable to load categories."
        );
      }

      setCategories(Array.isArray(data) ? data : []);

      if (Array.isArray(data) && data.length === 1) {
        setForm((current) => ({
          ...current,
          categoryId: data[0].id,
        }));
      }
    } catch (error) {
      console.error("Load categories error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to load categories."
      );
    } finally {
      setCategoriesLoading(false);
    }
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!form.categoryId) {
      setError("Please select a category.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/seller-center/products/create",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name,
            description: form.description,
            categoryId: form.categoryId,
            price: form.price,
            piPrice: form.piPrice,
            quantity: Number(form.quantity),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to create product."
        );
      }

      router.push("/seller-center/products");
      router.refresh();
    } catch (error) {
      console.error("Create product error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to create product."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto max-w-3xl px-6 py-10">
        <h1 className="mb-2 text-4xl font-bold">
          Add New Product
        </h1>

        <p className="mb-8 text-gray-600">
          Add a product to your Tororo PiMall store.
        </p>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl bg-white p-8 shadow-lg"
        >
          {/* Product Name */}
          <div>
            <label className="mb-2 block font-medium">
              Product Name
            </label>

            <Input
              placeholder="Enter product name"
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block font-medium">
              Product Description
            </label>

            <textarea
              className="min-h-32 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="Describe your product"
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value,
                })
              }
              required
            />
          </div>

          {/* Category Dropdown */}
          <div>
            <label className="mb-2 block font-medium">
              Category
            </label>

            <select
              value={form.categoryId}
              onChange={(e) =>
                setForm({
                  ...form,
                  categoryId: e.target.value,
                })
              }
              disabled={categoriesLoading}
              required
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">
                {categoriesLoading
                  ? "Loading categories..."
                  : "Select a category"}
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

            {!categoriesLoading &&
              categories.length === 0 && (
                <p className="mt-2 text-sm text-red-600">
                  No active categories are available.
                </p>
              )}
          </div>

          {/* Prices */}
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block font-medium">
                Price (UGX)
              </label>

              <Input
                type="number"
                min="0"
                placeholder="10000"
                value={form.price}
                onChange={(e) =>
                  setForm({
                    ...form,
                    price: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Pi Price (π)
              </label>

              <Input
                type="number"
                min="0"
                step="0.00000001"
                placeholder="1"
                value={form.piPrice}
                onChange={(e) =>
                  setForm({
                    ...form,
                    piPrice: e.target.value,
                  })
                }
                required
              />
            </div>
          </div>

          {/* Quantity */}
          <div>
            <label className="mb-2 block font-medium">
              Quantity
            </label>

            <Input
              type="number"
              min="0"
              placeholder="10"
              value={form.quantity}
              onChange={(e) =>
                setForm({
                  ...form,
                  quantity: e.target.value,
                })
              }
              required
            />
          </div>

          {/* Submit */}
          <Button
            type="submit"
            className="w-full"
            disabled={
              loading ||
              categoriesLoading ||
              categories.length === 0
            }
          >
            {loading
              ? "Creating Product..."
              : "Create Product"}
          </Button>
        </form>
      </div>
    </div>
  );
}