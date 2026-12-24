
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type WishlistProduct = {
  id: string;
  name: string;
  description: string;
  price: number | string;
  piPrice: number | string | null;
  quantity: number;
  image: string | null;
  active: boolean;
  business?: {
    name: string;
  };
};

type WishlistItem = {
  id: string;
  productId: string;
  createdAt: string;
  product: WishlistProduct;
};

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadWishlist = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/wishlist", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to load your wishlist."
        );
      }

      setItems(data.wishlist || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading your wishlist."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const removeProduct = async (productId: string) => {
    try {
      setRemovingId(productId);
      setError("");

      const response = await fetch("/api/wishlist", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to remove this product."
        );
      }

      setItems((current) =>
        current.filter((item) => item.productId !== productId)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to remove this product."
      );
    } finally {
      setRemovingId(null);
    }
  };

  const formatUGX = (price: number | string) =>
    `UGX ${Number(price).toLocaleString("en-UG", {
      maximumFractionDigits: 0,
    })}`;

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-12">
        <div className="mx-auto max-w-6xl text-center">
          <p className="text-gray-600">Loading your wishlist...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Wishlist
            </h1>
            <p className="mt-2 text-gray-600">
              Keep track of the products you love.
            </p>
          </div>

          <Link
            href="/shop"
            className="rounded-lg bg-purple-700 px-5 py-3 font-semibold text-white transition hover:bg-purple-800"
          >
            Continue Shopping
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
          >
            {error}
            <button
              onClick={loadWishlist}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {items.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mb-4 text-5xl" aria-hidden="true">
              ♡
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              Your wishlist is empty
            </h2>
            <p className="mt-2 text-gray-600">
              Browse the marketplace and save products you would
              like to purchase later.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-block rounded-lg bg-purple-700 px-6 py-3 font-semibold text-white hover:bg-purple-800"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-5 text-sm text-gray-600">
              {items.length} saved{" "}
              {items.length === 1 ? "product" : "products"}
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => {
                const product = item.product;

                return (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                  >
                    <div className="relative flex h-52 items-center justify-center bg-gray-100">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-sm text-gray-400">
                          No product image
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => removeProduct(product.id)}
                        disabled={removingId === product.id}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="absolute right-3 top-3 rounded-full bg-white px-3 py-2 text-sm font-semibold text-red-600 shadow hover:bg-red-50 disabled:opacity-50"
                      >
                        {removingId === product.id
                          ? "Removing..."
                          : "♥ Remove"}
                      </button>
                    </div>

                    <div className="p-5">
                      <h2 className="text-lg font-bold text-gray-900">
                        {product.name}
                      </h2>

                      {product.business?.name && (
                        <p className="mt-1 text-sm text-gray-500">
                          Seller: {product.business.name}
                        </p>
                      )}

                      <p className="mt-3 line-clamp-2 text-sm text-gray-600">
                        {product.description}
                      </p>

                      <p className="mt-4 text-lg font-bold text-purple-700">
                        {formatUGX(product.price)}
                      </p>

                      {product.piPrice !== null &&
                        product.piPrice !== undefined && (
                          <p className="mt-1 text-sm font-medium text-gray-600">
                            {Number(product.piPrice).toLocaleString(
                              "en-US",
                              { maximumFractionDigits: 8 }
                            )}{" "}
                            π
                          </p>
                        )}

                      <p
                        className={`mt-3 text-sm font-semibold ${
                          !product.active || product.quantity <= 0
                            ? "text-red-600"
                            : "text-green-700"
                        }`}
                      >
                        {!product.active
                          ? "Currently unavailable"
                          : product.quantity <= 0
                            ? "Out of stock"
                            : `${product.quantity} available`}
                      </p>

                      <Link
                        href={`/product/${product.id}`}
                        className="mt-5 block rounded-lg border border-purple-700 px-4 py-3 text-center font-semibold text-purple-700 transition hover:bg-purple-50"
                      >
                        View Product
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
