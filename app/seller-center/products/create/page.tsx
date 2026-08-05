"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function CreateProductPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
  name: "",
  description: "",
  categoryId: "",
  price: "",
  piPrice: "",
  quantity: "",
});
  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await fetch(
        "/api/seller-center/products/create",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create product.");
      }

      router.push("/seller-center/products");
    } catch (error) {
      console.error(error);
      alert("Unable to create product.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto max-w-3xl px-6 py-10">
        <h1 className="mb-8 text-4xl font-bold">
          Add New Product
        </h1>

        <form
  onSubmit={handleSubmit}
  className="space-y-6"
>
  <Input
    placeholder="Product Name"
    value={form.name}
    onChange={(e) =>
      setForm({
        ...form,
        name: e.target.value,
      })
    }
    required
  />

  <Input
    placeholder="Product Description"
    value={form.description}
    onChange={(e) =>
      setForm({
        ...form,
        description: e.target.value,
      })
    }
    required
  />

  <Input
    placeholder="Category ID"
    value={form.categoryId}
    onChange={(e) =>
      setForm({
        ...form,
        categoryId: e.target.value,
      })
    }
    required
  />

  <Input
    type="number"
    placeholder="Price (UGX)"
    value={form.price}
    onChange={(e) =>
      setForm({
        ...form,
        price: e.target.value,
      })
    }
  />

  <Input
    type="number"
    step="0.00000001"
    placeholder="Pi Price (π)"
    value={form.piPrice}
    onChange={(e) =>
      setForm({
        ...form,
        piPrice: e.target.value,
      })
    }
    required
  />

  <Input
    type="number"
    placeholder="Quantity"
    value={form.quantity}
    onChange={(e) =>
      setForm({
        ...form,
        quantity: e.target.value,
      })
    }
    required
  />

  <Button
    type="submit"
    className="w-full"
    disabled={loading}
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