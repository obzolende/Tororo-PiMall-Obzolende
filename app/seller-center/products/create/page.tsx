
"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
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
  const [uploading, setUploading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState("");

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    sku: "",
    featured: false,
    categoryId: "",
    price: "",
    piPrice: "",
    quantity: "",
  });

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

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

  function handleImageChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must not exceed 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function uploadProductImage(): Promise<string | null> {
    if (!selectedImage) return null;

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedImage);

      const response = await fetch(
        "/api/seller-center/upload-image",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Image upload failed."
        );
      }

      if (!data.imageUrl) {
        throw new Error("Cloudinary did not return an image URL.");
      }

      return data.imageUrl;
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.categoryId) {
      setError("Please select a category.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Upload the selected image first.
      const uploadedImageUrl = await uploadProductImage();

      // Create the product using the uploaded image URL.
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
            sku: form.sku,
            image: uploadedImageUrl,
            featured: form.featured,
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

          {/* SKU */}
          <div>
            <label className="mb-2 block font-medium">
              Product SKU (Optional)
            </label>

            <Input
              placeholder="Example: TOM-TEST-001"
              value={form.sku}
              onChange={(e) =>
                setForm({
                  ...form,
                  sku: e.target.value,
                })
              }
            />

            <p className="mt-1 text-sm text-gray-500">
              A unique identification code for your product.
            </p>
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

          {/* Product Image Upload */}
          <div>
            <label className="mb-2 block font-medium">
              Product Image
            </label>

            <Input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
            />

            <p className="mt-1 text-sm text-gray-500">
              Select a JPG, PNG, or WebP image. Maximum size: 5 MB.
            </p>

            {previewUrl && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium">
                  Image Preview
                </p>

                <img
                  src={previewUrl}
                  alt="Selected product preview"
                  className="h-48 w-48 rounded-lg border object-cover"
                />

                <p className="mt-2 text-sm text-gray-600">
                  {selectedImage?.name}
                </p>
              </div>
            )}
          </div>

          {/* Featured Product */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="featured"
              checked={form.featured}
              onChange={(e) =>
                setForm({
                  ...form,
                  featured: e.target.checked,
                })
              }
              className="h-4 w-4"
            />

            <label htmlFor="featured" className="font-medium">
              Feature this product on the marketplace
            </label>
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
                step="any"
                placeholder="10000"
                value={form.price}
                onChange={(e) =>
                  setForm({
                    ...form,
                    price: e.target.value,
                  })
                }
                required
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
              step="1"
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
              uploading ||
              categoriesLoading ||
              categories.length === 0
            }
          >
            {uploading
              ? "Uploading Image..."
              : loading
                ? "Creating Product..."
                : "Create Product"}
          </Button>
        </form>
      </div>
    </div>
  );
}
