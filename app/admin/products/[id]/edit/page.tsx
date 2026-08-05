"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

interface Business {
  id: string;
  name: string;
}

interface Category {
  id: string;
  name: string;
}

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("");
  const [piPrice, setPiPrice] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [image, setImage] = useState("");

  const [businessId, setBusinessId] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const [featured, setFeatured] = useState(false);
  const [active, setActive] = useState(true);

  useEffect(() => {
    loadBusinesses();
    loadCategories();
    loadProduct();
  }, []);

  async function loadBusinesses() {
    try {
      const res = await fetch("/api/admin/businesses");

      if (!res.ok) {
        throw new Error("Failed to load businesses");
      }

      const data = await res.json();
      setBusinesses(data);
    } catch (error) {
      console.error(error);
    }
  }

  async function loadCategories() {
    try {
      const res = await fetch("/api/admin/categories");

      if (!res.ok) {
        throw new Error("Failed to load categories");
      }

      const data = await res.json();
      setCategories(data);
    } catch (error) {
      console.error(error);
    }
  }

  async function loadProduct() {
    try {
      const res = await fetch(`/api/admin/products/${params.id}`);

      if (!res.ok) {
        throw new Error("Failed to load product");
      }

      const product = await res.json();

      setName(product.name || "");
      setDescription(product.description || "");
      setSku(product.sku || "");
      setPrice(product.price?.toString() || "");
      setPiPrice(product.piPrice?.toString() || "");
      setQuantity(product.quantity || 0);
      setImage(product.image || "");

      setBusinessId(product.businessId || "");
      setCategoryId(product.categoryId || "");

      setFeatured(product.featured);
      setActive(product.active);
    } catch (error) {
      console.error(error);
      alert("Unable to load product.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setSaving(true);

    try {
      const res = await fetch(`/api/admin/products/${params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description,
          sku,
          price,
          piPrice,
          quantity,
          image,
          businessId,
          categoryId,
          featured,
          active,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to update product");
      }

      alert("Product updated successfully.");

      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("Unable to update product.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-lg font-semibold">
        Loading product...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">

      <div className="mb-8">

        <h1 className="text-3xl font-bold">
          Edit Product
        </h1>

        <p className="text-gray-500 mt-2">
          Update product information.
        </p>

      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        <div>

          <label className="block mb-2 font-medium">
            Product Name
          </label>

          <input
            className="w-full border rounded-lg p-3"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

        </div>

        <div>

          <label className="block mb-2 font-medium">
            Description
          </label>

          <textarea
            rows={5}
            className="w-full border rounded-lg p-3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

        </div>

        <div className="grid grid-cols-2 gap-6">

          <div>

            <label className="block mb-2 font-medium">
              SKU
            </label>

            <input
              className="w-full border rounded-lg p-3"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
            />

          </div>

          <div>

            <label className="block mb-2 font-medium">
              Quantity
            </label>

            <input
              type="number"
              className="w-full border rounded-lg p-3"
              value={quantity}
              onChange={(e) =>
                setQuantity(Number(e.target.value))
              }
            />

          </div>

        </div>

        <div className="grid grid-cols-2 gap-6">

          <div>

            <label className="block mb-2 font-medium">
              Price (UGX)
            </label>

            <input
              type="number"
              step="0.01"
              className="w-full border rounded-lg p-3"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />

          </div>

          <div>

            <label className="block mb-2 font-medium">
              Pi Price
            </label>

            <input
              type="number"
              step="0.00000001"
              className="w-full border rounded-lg p-3"
              value={piPrice}
              onChange={(e) => setPiPrice(e.target.value)}
            />

          </div>

        </div>
                <div>

          <label className="block mb-2 font-medium">
            Product Image URL
          </label>

          <input
            type="text"
            className="w-full border rounded-lg p-3"
            placeholder="https://example.com/product.jpg"
            value={image}
            onChange={(e) => setImage(e.target.value)}
          />

        </div>

        <div className="grid grid-cols-2 gap-6">

          <div>

            <label className="block mb-2 font-medium">
              Business
            </label>

            <select
              className="w-full border rounded-lg p-3"
              value={businessId}
              onChange={(e) => setBusinessId(e.target.value)}
              required
            >
              <option value="">
                Select Business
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

          <div>

            <label className="block mb-2 font-medium">
              Category
            </label>

            <select
              className="w-full border rounded-lg p-3"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              <option value="">
                Select Category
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

        <div className="flex items-center gap-8">

          <label className="flex items-center gap-2">

            <input
              type="checkbox"
              checked={featured}
              onChange={(e) =>
                setFeatured(e.target.checked)
              }
            />

            Featured Product

          </label>

          <label className="flex items-center gap-2">

            <input
              type="checkbox"
              checked={active}
              onChange={(e) =>
                setActive(e.target.checked)
              }
            />

            Active Product

          </label>

        </div>

        <div className="flex gap-4 pt-6">

          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
          >
            {saving
              ? "Updating..."
              : "Update Product"}
          </button>

          <Link
            href="/admin/products"
            className="border border-gray-300 px-6 py-3 rounded-lg hover:bg-gray-100"
          >
            Cancel
          </Link>

        </div>

      </form>

    </div>
  );
}