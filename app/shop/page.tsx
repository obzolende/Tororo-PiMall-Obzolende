
"use client";

import { Search, Filter, ShoppingCart, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function ShopPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [wishlistLoadingId, setWishlistLoadingId] = useState<string | null>(
    null
  );

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch("/api/products");
        const data = await res.json();

        console.log("Products API:", data);

        if (res.ok && Array.isArray(data)) {
          setProducts(data);
        } else {
          console.error("Expected a product array:", data);
          setProducts([]);
        }
      } catch (error) {
        console.error("Unable to load products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  async function addToWishlist(productId: string) {
    try {
      setWishlistLoadingId(productId);

      const response = await fetch("/api/wishlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save product.");
      }

      alert(data.message || "Product saved to your wishlist.");
    } catch (error) {
      console.error("Add to wishlist error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to add product to wishlist."
      );
    } finally {
      setWishlistLoadingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-blue-600">
                <span className="text-sm font-bold text-white">π</span>
              </div>

              <h1 className="text-xl font-bold text-gray-900">Shop</h1>
            </Link>

            <div className="flex items-center gap-2">
              <Link href="/wishlist">
                <Button variant="outline" size="sm">
                  <Heart className="mr-2 h-4 w-4" />
                  Wishlist
                </Button>
              </Link>

              <Link href="/cart">
                <Button variant="outline" size="sm">
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Cart
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Search and Filter */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />

            <Input
              placeholder="Search products..."
              className="pl-10"
            />
          </div>

          <Button
            variant="outline"
            className="bg-transparent sm:w-auto"
          >
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-12 text-center text-gray-600">
            Loading products...
          </div>
        )}

        {/* Empty Products */}
        {!loading && products.length === 0 && (
          <div className="rounded-xl bg-white py-12 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              No products available
            </h2>
            <p className="mt-2 text-gray-600">
              Please check again later.
            </p>
          </div>
        )}

        {/* Product Grid */}
        {!loading && products.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <Card
                key={product.id}
                className="overflow-hidden transition-shadow hover:shadow-lg"
              >
                <div className="relative aspect-square">
                  <Image
                    src={product.image || "/placeholder.svg"}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />

                  <Badge className="absolute left-2 top-2 bg-purple-600">
                    {product.category?.name || "Product"}
                  </Badge>
                </div>

                <CardContent className="p-4">
                  <div className="space-y-3">
                    <h3 className="line-clamp-2 text-lg font-semibold">
                      {product.name}
                    </h3>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        <span className="text-2xl font-bold text-purple-600">
                          π
                        </span>

                        <span className="text-xl font-bold">
                          {product.piPrice ?? product.price}
                        </span>
                      </div>

                      <div className="flex items-center space-x-1">
                        <span className="text-yellow-500">★</span>
                        <span className="text-sm text-gray-600">
                          New
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Link href={`/product/${product.id}`}>
                        <Button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                          View Details
                        </Button>
                      </Link>

                      {/* Add to Wishlist */}
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        disabled={wishlistLoadingId === product.id}
                        onClick={() => addToWishlist(product.id)}
                      >
                        <Heart className="mr-2 h-4 w-4" />

                        {wishlistLoadingId === product.id
                          ? "Saving..."
                          : "Add to Wishlist"}
                      </Button>

                      {/* Add to Cart */}
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={async () => {
                          try {
                            const response = await fetch("/api/cart", {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                              },
                              body: JSON.stringify({
                                productId: product.id,
                              }),
                            });

                            const data = await response.json();

                            if (!response.ok) {
                              throw new Error(
                                data.error || "Unable to add product to cart."
                              );
                            }

                            alert(data.message || "Product added to cart.");
                          } catch (error) {
                            console.error("Add to cart error:", error);

                            alert(
                              error instanceof Error
                                ? error.message
                                : "Unable to add product to cart."
                            );
                          }
                        }}
                      >
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Add to Cart
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
