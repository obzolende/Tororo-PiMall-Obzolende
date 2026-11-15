"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Star,
  ShoppingCart,
  Heart,
  Minus,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  description: string;
  sku: string | null;
  price: string;
  piPrice: string | null;
  quantity: number;
  image: string | null;
  featured: boolean;
  active: boolean;
  business: {
    id: string;
    name: string;
  };
  category: {
    id: string;
    name: string;
  };
  reviews: {
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
  }[];
  reviewCount: number;
  averageRating: number;
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addingToWishlist, setAddingToWishlist] = useState(false);
  const [productId, setProductId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadProduct() {
      try {
        const { id } = await params;

        if (mounted) {
          setProductId(id);
        }

        const response = await fetch(`/api/products/${id}`);

        if (!response.ok) {
          throw new Error("Product not found.");
        }

        const data = await response.json();

        if (mounted) {
          setProduct(data);
        }
      } catch (error) {
        console.error("Product loading error:", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      mounted = false;
    };
  }, [params]);

  async function addToCart() {
    if (!product) return;

    try {
      setAddingToCart(true);

      const response = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          quantity,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to add product to cart."
        );
      }

      alert(data.message || "Product added to cart.");
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to add product to cart."
      );
    } finally {
      setAddingToCart(false);
    }
  }

  async function addToWishlist() {
    if (!product) return;

    try {
      setAddingToWishlist(true);

      const response = await fetch("/api/wishlist", {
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
          data.message || "Unable to add to wishlist."
        );
      }

      alert(data.message || "Added to wishlist.");
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to add to wishlist."
      );
    } finally {
      setAddingToWishlist(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-semibold">
          Loading product...
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-xl font-semibold">
          Product not found.
        </p>

        <Link href="/shop">
          <Button>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Shop
          </Button>
        </Link>
      </div>
    );
  }

  const maxQuantity = Math.max(product.quantity, 1);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/shop"
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">
                Back to Shop
              </span>
            </Link>

            <Link href="/cart">
              <Button variant="outline" size="sm">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Cart
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="aspect-square relative rounded-lg overflow-hidden bg-white">
              <Image
                src={product.image || "/placeholder.svg"}
                alt={product.name}
                fill
                className="object-cover"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <Badge className="mb-2 bg-purple-100 text-purple-800">
                {product.category?.name || "Product"}
              </Badge>

              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                {product.name}
              </h1>

              <div className="flex items-center space-x-2 mb-4">
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-5 h-5 ${
                        star <= Math.round(
                          product.averageRating
                        )
                          ? "text-yellow-400 fill-current"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>

                <span className="text-sm text-gray-600">
                  ({product.averageRating.toFixed(1)}) •{" "}
                  {product.reviewCount} reviews
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="text-4xl font-bold text-purple-600">
                  π
                </span>

                <span className="text-3xl font-bold">
                  {product.piPrice ?? "Not set"}
                </span>
              </div>

              <p className="text-gray-600">
                UGX{" "}
                {Number(product.price).toLocaleString()}
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">
                Description
              </h3>

              <p className="text-gray-600 leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="space-y-2">
              <p>
                <span className="font-semibold">
                  Seller:
                </span>{" "}
                {product.business?.name ||
                  "Unknown seller"}
              </p>

              <p>
                <span className="font-semibold">
                  SKU:
                </span>{" "}
                {product.sku || "Not available"}
              </p>

              <p>
                <span className="font-semibold">
                  Stock:
                </span>{" "}
                {product.quantity}
              </p>
            </div>

            <Card>
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    Quantity
                  </span>

                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={quantity <= 1}
                      onClick={() =>
                        setQuantity((current) =>
                          Math.max(1, current - 1)
                        )
                      }
                    >
                      <Minus className="w-4 h-4" />
                    </Button>

                    <span className="text-lg font-medium px-4">
                      {quantity}
                    </span>

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={
                        quantity >= maxQuantity
                      }
                      onClick={() =>
                        setQuantity((current) =>
                          Math.min(
                            maxQuantity,
                            current + 1
                          )
                        )
                      }
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                    disabled={
                      product.quantity <= 0 ||
                      addingToCart
                    }
                    onClick={addToCart}
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />

                    {addingToCart
                      ? "Adding..."
                      : product.quantity <= 0
                        ? "Out of Stock"
                        : "Add to Cart"}
                  </Button>

                  <Button
                    variant="outline"
                    className="sm:w-auto"
                    disabled={addingToWishlist}
                    onClick={addToWishlist}
                  >
                    <Heart className="w-4 h-4 mr-2" />

                    {addingToWishlist
                      ? "Adding..."
                      : "Wishlist"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">
                Customer Reviews
              </h3>

              {product.reviews.length === 0 ? (
                <p className="text-gray-500">
                  No reviews yet.
                </p>
              ) : (
                product.reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center mb-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= review.rating
                                ? "text-yellow-400 fill-current"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>

                      {review.comment && (
                        <p className="text-gray-600">
                          {review.comment}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}