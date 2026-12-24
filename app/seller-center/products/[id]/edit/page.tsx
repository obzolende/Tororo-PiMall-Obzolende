
"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { Save, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CategoryOption {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  sku: string | null;
  price: number | string;
  piPrice: number | string | null;
  quantity: number;
  image: string | null;
  featured: boolean;
  active: boolean;
  category?: {
    id: string;
    name: string;
  } | null;
}

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const productId = params.id as string;

  const [loading, setLoading] = useState(true);
const [saving, setSaving] = useState(false);
const [uploading, setUploading] = useState(false);
const [error, setError] = useState("");

const [selectedImage, setSelectedImage] = useState<File | null>(null);
const [previewUrl, setPreviewUrl] = useState("");;

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    description: "",
    categoryId: "",
    sku: "",
    price: "",
    piPrice: "",
    quantity: "",
    image: "",
    featured: false,
    active: true,
  });

// Clean up temporary image preview when it changes.
useEffect(() => {
  return () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
  };
}, [previewUrl]);

// Handle replacement image selection.
function handleImageChange(
  e: ChangeEvent<HTMLInputElement>
) {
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
  // Load active product categories.
  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await fetch("/api/categories");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.message || "Unable to load categories."
          );
        }

        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Load categories error:", err);
        setError("Unable to load categories.");
      } finally {
        setCategoriesLoading(false);
      }
    }

    loadCategories();
  }, []);

  // Load the product being edited.
  useEffect(() => {
    if (!productId) return;

    async function loadProduct() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/seller-center/products/${productId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.message || "Unable to load product."
          );
        }

        const product: Product = data;

        setForm({
          name: product.name || "",
          description: product.description || "",
          categoryId: product.category?.id || "",
          sku: product.sku || "",
          price: String(product.price ?? ""),
          piPrice:
            product.piPrice == null
              ? ""
              : String(product.piPrice),
          quantity: String(product.quantity ?? 0),
          image: product.image || "",
          featured: Boolean(product.featured),
          active: Boolean(product.active),
        });
      } catch (err) {
        console.error("Load product error:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load product."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [productId]);

// Upload replacement image to Cloudinary.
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

  // Save the updated product.
  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

const uploadedImageUrl = await uploadProductImage();
const imageToSave = uploadedImageUrl ?? form.image;

      const response = await fetch(
        `/api/seller-center/products/${productId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            description: form.description.trim(),
            categoryId: form.categoryId,
            sku: form.sku.trim() || null,
            price: Number(form.price),
            piPrice:
              form.piPrice.trim() === ""
                ? null
                : Number(form.piPrice),
            quantity: Number(form.quantity),
           image: imageToSave.trim() || null,
            featured: form.featured,
            active: form.active,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Unable to update product."
        );
      }

      router.push("/seller-center/products");
      router.refresh();
    } catch (err) {
      console.error("Update product error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating."
      );
    } finally {
      setSaving(false);
    }
  }

  // Show loading state while product loads.
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading product...</p>
      </div>
    );
  }

  // Show an error if the product could not load.
  if (error && !form.name) {
    return (
      <div className="min-h-screen p-8">
        <div className="max-w-3xl mx-auto">
          <p className="mb-6 text-red-600">{error}</p>

          <Button
            type="button"
            onClick={() => router.push("/seller-center/products")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to My Products
          </Button>
        </div>
      </div>
    );
  }

  // Main edit page.
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="mb-8">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/seller-center/products")}
            className="mb-5"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to My Products
          </Button>

          <h1 className="text-3xl font-bold text-gray-900">
            Edit Product
          </h1>

          <p className="mt-2 text-gray-600">
            Update your product information below.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl shadow-lg p-8 space-y-6"
        >
          {/* Product Name */}
          <div>
            <label className="block mb-2 font-medium">
              Product Name
            </label>

            <Input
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
            <label className="block mb-2 font-medium">
              Description
            </label>

            <textarea
              className="w-full min-h-32 rounded-md border border-input bg-background px-3 py-2 text-sm"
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

          {/* Category */}
          <div>
            <label className="block mb-2 font-medium">
              Product Category
            </label>

            <select
              value={form.categoryId}
              onChange={(e) =>
                setForm({
                  ...form,
                  categoryId: e.target.value,
                })
              }
              disabled={categoriesLoading || saving}
              required
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">
                {categoriesLoading
                  ? "Loading categories..."
                  : "Select a category"}
              </option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {!categoriesLoading && categories.length === 0 && (
              <p className="mt-2 text-sm text-red-600">
                No active categories found. Please check your categories.
              </p>
            )}
          </div>

          {/* SKU */}
          <div>
            <label className="block mb-2 font-medium">
              Product SKU
            </label>

            <Input
              value={form.sku}
              onChange={(e) =>
                setForm({
                  ...form,
                  sku: e.target.value,
                })
              }
              placeholder="Optional product code"
            />
          </div>

          {/* UGX Price */}
          <div>
            <label className="block mb-2 font-medium">
              Price (UGX)
            </label>

            <Input
              type="number"
              min="0.01"
              step="0.01"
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

          {/* Pi Price */}
          <div>
            <label className="block mb-2 font-medium">
              Pi Price
            </label>

            <Input
              type="number"
              min="0"
              step="0.00000001"
              value={form.piPrice}
              onChange={(e) =>
                setForm({
                  ...form,
                  piPrice: e.target.value,
                })
              }
              placeholder="Optional"
            />
          </div>

          {/* Quantity */}
          <div>
            <label className="block mb-2 font-medium">
              Quantity
            </label>

            <Input
              type="number"
              min="0"
              step="1"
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

         {/* Product Image Upload */}
<div>
  <label className="block mb-2 font-medium">
    Product Image
  </label>

  <Input
    type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={handleImageChange}
    disabled={saving || uploading}
  />

  <p className="mt-1 text-sm text-gray-500">
    Select a JPG, PNG, or WebP image. Maximum size: 5 MB.
  </p>

  {(previewUrl || form.image) && (
    <div className="mt-4">
      <p className="mb-2 text-sm font-medium">
        {previewUrl ? "New Image Preview" : "Current Product Image"}
      </p>

      <img
        src={previewUrl || form.image}
        alt="Product preview"
        className="h-48 w-48 rounded-lg border object-cover"
      />

      {selectedImage && (
        <p className="mt-2 text-sm text-gray-600">
          {selectedImage.name}
        </p>
      )}
    </div>
  )}
</div>
          {/* Product Options */}
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm({
                    ...form,
                    featured: e.target.checked,
                  })
                }
                className="h-4 w-4"
              />

              <span className="font-medium">
                Featured Product
              </span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) =>
                  setForm({
                    ...form,
                    active: e.target.checked,
                  })
                }
                className="h-4 w-4"
              />

              <span className="font-medium">
                Product Active
              </span>
            </label>
          </div>

          {/* Save */}
          <Button
            type="submit"
            className="w-full"
           disabled={saving || uploading || categoriesLoading}
          >
            <Save className="w-4 h-4 mr-2" />

            {uploading
  ? "Uploading Image..."
  : saving
    ? "Saving Changes..."
    : "Save Changes"}
          </Button>
        </form>
      </div>
    </div>
  );
}
