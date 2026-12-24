
"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Seller {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
}

interface Category {
  id: string;
  name: string;
}

export default function CreateBusinessPage() {
  const router = useRouter();

  const [sellers, setSellers] = useState<Seller[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [sellerId, setSellerId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [registrationNo, setRegistrationNo] = useState("");
  const [taxId, setTaxId] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [logo, setLogo] = useState("");

  const [loadingSellers, setLoadingSellers] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchSellers() {
      try {
        const response = await fetch(
          "/api/admin/businesses/sellers"
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load sellers.");
        }

        setSellers(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load sellers."
        );
      } finally {
        setLoadingSellers(false);
      }
    }

    async function fetchCategories() {
      try {
        const response = await fetch("/api/categories");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load categories.");
        }

        setCategories(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load categories."
        );
      } finally {
        setLoadingCategories(false);
      }
    }

    fetchSellers();
    fetchCategories();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!sellerId) {
      setError("Please select a seller account.");
      return;
    }

    if (!category) {
      setError("Please select a business category.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/businesses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sellerId,
          name,
          description,
          category,
          registrationNo,
          taxId,
          phone,
          email,
          website,
          logo,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create business.");
      }

      router.push("/admin/businesses");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-2">
        Create Business
      </h1>

      <p className="text-gray-500 mb-6">
        Register a business on behalf of an existing active seller.
      </p>

      {error && (
        <div className="mb-4 rounded bg-red-100 text-red-700 p-3">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block mb-2 font-medium">
            Select Business Owner (Seller)
          </label>

          <select
            value={sellerId}
            onChange={(e) => setSellerId(e.target.value)}
            className="w-full border rounded p-3"
            required
            disabled={loadingSellers || sellers.length === 0}
          >
            <option value="">
              {loadingSellers
                ? "Loading active sellers..."
                : sellers.length === 0
                  ? "No active sellers available"
                  : "Select a seller"}
            </option>

            {sellers.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.username} — {seller.firstName}{" "}
                {seller.lastName} ({seller.email || "No email"})
              </option>
            ))}
          </select>

          <p className="text-sm text-gray-500 mt-2">
            Only active seller accounts are displayed.
          </p>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Business Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded p-2"
            rows={4}
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Business Category
          </label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border rounded p-3"
            required
            disabled={loadingCategories || categories.length === 0}
          >
            <option value="">
              {loadingCategories
                ? "Loading categories..."
                : categories.length === 0
                  ? "No active categories available"
                  : "Select a business category"}
            </option>

            {categories.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Registration Number
          </label>
          <input
            type="text"
            value={registrationNo}
            onChange={(e) => setRegistrationNo(e.target.value)}
            className="w-full border rounded p-2"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Tax ID
          </label>
          <input
            type="text"
            value={taxId}
            onChange={(e) => setTaxId(e.target.value)}
            className="w-full border rounded p-2"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Business Phone
          </label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Business Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded p-2"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Website
          </label>
          <input
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="w-full border rounded p-2"
            placeholder="https://example.com"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Logo URL
          </label>
          <input
            type="url"
            value={logo}
            onChange={(e) => setLogo(e.target.value)}
            className="w-full border rounded p-2"
            placeholder="https://example.com/logo.png"
          />
        </div>

        <div className="rounded border bg-yellow-50 p-4">
          <p className="font-semibold text-yellow-800">
            Business approval pending
          </p>
          <p className="text-sm text-yellow-700 mt-1">
            New businesses are automatically registered as
            PENDING, unverified and inactive. A SUPER_ADMIN
            must approve them before activation.
          </p>
        </div>

        <button
          type="submit"
          disabled={
            loading ||
            loadingSellers ||
            loadingCategories ||
            sellers.length === 0 ||
            categories.length === 0
          }
          className="w-full rounded bg-blue-600 text-white p-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Registering Business..." : "Register Business"}
        </button>
      </form>
    </div>
  );
}
