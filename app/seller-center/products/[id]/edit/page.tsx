"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Product {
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
  category: {
    id: string;
    name: string;
  };
}

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const productId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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

  useEffect(() => {
    if (productId) {
      loadProduct();
    }
  }, [productId]);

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
        price:
          product.price != null
            ? String(product.price)
            : "",
        piPrice:
          product.piPrice != null
            ? String(product.piPrice)
            : "",
        quantity:
          product.quantity != null
            ? String(product.quantity)
            : "0",
        image: product.image || "",
        featured: product.featured || false,
        active: product.active,
      });
    } catch (error) {
      console.error(
        "Load product error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to load product."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        `/api/seller-center/products/${productId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name,
            description: form.description,
            categoryId: form.categoryId,
            sku: form.sku,
            price: form.price,
            piPrice: form.piPrice,
            quantity: Number(form.quantity),
            image: form.image,
            featured: form.featured,
            active: form.active,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Unable to update product."
        );
      }

      router.push("/seller-center/products");
      router.refresh();
    } catch (error) {
      console.error(
        "Update product error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to update product."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-xl font-semibold">
          Loading product...
        </p>
      </div>
    );
  }

  if (error && !form.name) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto max-w-3xl px-6 py-10">

          <div className="bg-white rounded-xl shadow p-8 text-center">

            <h1 className="text-2xl font-bold text-red-600">
              Unable to Load Product
            </h1>

            <p className="mt-3 text-gray-600">
              {error}
            </p>

            <Link href="/seller-center/products">
              <Button className="mt-6">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to My Products
              </Button>
            </Link>

          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50">

      <div className="container mx-auto max-w-3xl px-6 py-10">

        <div className="flex items-center justify-between mb-8">

          <div>
            <h1 className="text-4xl font-bold">
              Edit Product
            </h1>

            <p className="mt-2 text-gray-600">
              Update your product information.
            </p>
          </div>

          <Link href="/seller-center/products">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>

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

          <div>
            <label className="block mb-2 font-medium">
              Category ID
            </label>

            <Input
              value={form.categoryId}
              onChange={(e) =>
                setForm({
                  ...form,
                  categoryId: e.target.value,
                })
              }
              required
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              SKU
            </label>

            <Input
              value={form.sku}
              onChange={(e) =>
                setForm({
                  ...form,
                  sku: e.target.value,
                })
              }
              placeholder="Optional"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">

            <div>
              <label className="block mb-2 font-medium">
                Price (UGX)
              </label>

              <Input
                type="number"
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
              <label className="block mb-2 font-medium">
                Pi Price
              </label>

              <Input
                type="number"
                step="0.00000001"
                value={form.piPrice}
                onChange={(e) =>
                  setForm({
                    ...form,
                    piPrice: e.target.value,
                  })
                }
              />
            </div>

          </div>

          <div>
            <label className="block mb-2 font-medium">
              Quantity
            </label>

            <Input
              type="number"
              min="0"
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

          <div>
            <label className="block mb-2 font-medium">
              Product Image URL
            </label>

            <Input
              value={form.image}
              onChange={(e) =>
                setForm({
                  ...form,
                  image: e.target.value,
                })
              }
              placeholder="Optional"
            />
          </div>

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

          <Button
            type="submit"
            className="w-full"
            disabled={saving}
          >
            <Save className="w-4 h-4 mr-2" />

            {saving
              ? "Saving Changes..."
              : "Save Changes"}
          </Button>

        </form>

      </div>

    </div>
  );
}