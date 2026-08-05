"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CreateProductPage() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [piPrice, setPiPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [saving, setSaving] = useState(false);

  async function saveProduct() {
    try {
      setSaving(true);

      const response = await fetch("/api/seller/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description,
          price: Number(price),
          piPrice: Number(piPrice),
          quantity: Number(quantity),
          categoryId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to save product.");
        return;
      }

      alert("Product saved successfully!");

      setName("");
      setDescription("");
      setPrice("");
      setPiPrice("");
      setQuantity("");
      setCategoryId("");

    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <div className="container mx-auto max-w-3xl px-4 py-8">

        <div className="flex items-center justify-between mb-8">

          <h1 className="text-4xl font-bold">
            Add Product
          </h1>

          <Link href="/seller/products">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>

        </div>

        <div className="bg-white rounded-xl shadow border p-8">

          <form className="space-y-6">

  <div>
    <label className="block font-medium mb-2">
      Product Name
    </label>

    <input
  type="text"
  value={name}
  onChange={(e) => setName(e.target.value)}
  className="w-full border rounded-lg p-3"
  placeholder="Enter product name"
/>
  </div>

  <div>
    <label className="block font-medium mb-2">
      Description
    </label>

    <textarea
  value={description}
  onChange={(e) => setDescription(e.target.value)}
  className="w-full border rounded-lg p-3"
  rows={4}
  placeholder="Describe your product"
/>
  </div>

  <div className="grid md:grid-cols-2 gap-6">

    <div>
      <label className="block font-medium mb-2">
        Price (UGX)
      </label>

     <input
  type="number"
  value={price}
  onChange={(e) => setPrice(e.target.value)}
  className="w-full border rounded-lg p-3"
  placeholder="50000"
/>
    </div>

    <div>
      <label className="block font-medium mb-2">
        Pi Price
      </label>

      <input
  type="number"
  value={piPrice}
  onChange={(e) => setPiPrice(e.target.value)}
  className="w-full border rounded-lg p-3"
  placeholder="5"
/>
    </div>

  </div>

  <div className="grid md:grid-cols-2 gap-6">

    <div>
      <label className="block font-medium mb-2">
        Quantity
      </label>

     <input
  type="number"
  value={quantity}
  onChange={(e) => setQuantity(e.target.value)}
  className="w-full border rounded-lg p-3"
  placeholder="100"
/>
    </div>

    <div>
      <label className="block font-medium mb-2">
        Category
      </label>

      <input
  type="text"
  value={categoryId}
  onChange={(e) => setCategoryId(e.target.value)}
  className="w-full border rounded-lg p-3"
  placeholder="Enter Category ID"
/>
    </div>

  </div>

  <Button
  className="w-full"
  onClick={saveProduct}
  disabled={saving}
>
  {saving ? "Saving..." : "Save Product"}
</Button>

</form>
        </div>

      </div>

    </div>
  );
}