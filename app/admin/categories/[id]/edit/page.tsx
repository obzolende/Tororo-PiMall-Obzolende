"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditCategoryPage() {
  const params = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [active, setActive] = useState(true);

  useEffect(() => {
    async function loadCategory() {
      try {
        const res = await fetch(`/api/admin/categories/${params.id}`);

        if (!res.ok) {
          throw new Error("Failed to load category");
        }

        const data = await res.json();

        setName(data.name || "");
        setDescription(data.description || "");
        setImageUrl(data.imageUrl || "");
        setActive(data.active);
      } catch (error) {
        console.error(error);
        alert("Unable to load category.");
      } finally {
        setLoading(false);
      }
    }

    loadCategory();
  }, [params.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setSaving(true);

    try {
      const res = await fetch(`/api/admin/categories/${params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description,
          imageUrl,
          active,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to update category");
      }

      alert("Category updated successfully.");

      router.push("/admin/categories");
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("Error updating category.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-lg font-semibold">
        Loading category...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        Edit Category
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div>
          <label className="block mb-2 font-medium">
            Category Name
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
            className="w-full border rounded-lg p-3"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Image URL
          </label>

          <input
            className="w-full border rounded-lg p-3"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3">
          <input
            id="active"
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />

          <label htmlFor="active">
            Active Category
          </label>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
          >
            {saving ? "Saving..." : "Update Category"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/admin/categories")}
            className="border px-6 py-3 rounded-lg"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}