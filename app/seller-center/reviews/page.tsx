"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  MessageSquare,
  Package,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: {
    id: string;
    username: string | null;
    firstName: string | null;
    lastName: string | null;
  };
  product: {
    id: string;
    name: string;
    businessId: string;
  };
}

interface ReviewsData {
  averageRating: number;
  totalReviews: number;
  reviews: Review[];
}

export default function SellerReviewsPage() {
  const [data, setData] =
    useState<ReviewsData | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReviews() {
      try {
        const response = await fetch(
          "/api/seller/reviews"
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result?.message ||
              "Unable to load seller reviews."
          );
        }

        setData(result);
      } catch (error) {
        console.error(
          "Seller Reviews Error:",
          error
        );
      } finally {
        setLoading(false);
      }
    }

    loadReviews();
  }, []);

  function getCustomerName(review: Review) {
    const fullName = [
      review.user.firstName,
      review.user.lastName,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      fullName ||
      review.user.username ||
      "Customer"
    );
  }

  function renderStars(rating: number) {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-5 h-5 ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-xl font-semibold">
          Loading Seller Reviews...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <Card className="w-full max-w-md">
          <CardContent className="py-10 text-center">
            <p className="text-red-600 font-semibold">
              Unable to load seller reviews.
            </p>

            <Link href="/seller-center">
              <Button className="mt-4">
                Back to Seller Center
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50">

      <div className="container mx-auto px-4 py-8">

        {/* Header */}

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

          <div>
            <h1 className="text-4xl font-bold">
              Seller Reviews
            </h1>

            <p className="mt-2 text-gray-600">
              See what customers are saying about your products.
            </p>
          </div>

          <Link href="/seller-center">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Seller Center
            </Button>
          </Link>

        </div>

        {/* Rating Summary */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">

          <Card>

            <CardContent className="p-6">

              <div className="flex items-center gap-4">

                <div className="rounded-full bg-yellow-100 p-4">
                  <Star className="w-8 h-8 fill-yellow-500 text-yellow-500" />
                </div>

                <div>

                  <p className="text-sm text-gray-500">
                    Average Rating
                  </p>

                  <p className="text-4xl font-bold text-yellow-600">
                    {data.averageRating.toFixed(1)}
                  </p>

                  <div className="mt-1">
                    {renderStars(
                      Math.round(
                        data.averageRating
                      )
                    )}
                  </div>

                </div>

              </div>

            </CardContent>

          </Card>

          <Card>

            <CardContent className="p-6">

              <div className="flex items-center gap-4">

                <div className="rounded-full bg-blue-100 p-4">
                  <MessageSquare className="w-8 h-8 text-blue-600" />
                </div>

                <div>

                  <p className="text-sm text-gray-500">
                    Total Reviews
                  </p>

                  <p className="text-4xl font-bold text-blue-600">
                    {data.totalReviews}
                  </p>

                  <p className="text-sm text-gray-500">
                    Customer reviews
                  </p>

                </div>

              </div>

            </CardContent>

          </Card>

        </div>

        {/* Reviews */}

        <Card>

          <CardHeader>
            <CardTitle>
              Customer Reviews
            </CardTitle>
          </CardHeader>

          <CardContent>

            {data.reviews.length === 0 ? (
              <div className="py-12 text-center">

                <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-400" />

                <h2 className="text-2xl font-bold">
                  No Reviews Yet
                </h2>

                <p className="mt-2 text-gray-500">
                  Customers have not reviewed your products yet.
                </p>

              </div>
            ) : (
              <div className="space-y-5">

                {data.reviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-xl border bg-gray-50 p-5"
                  >

                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">

                      <div>

                        <div className="flex items-center gap-3">
                          <div className="rounded-full bg-white p-2 border">
                            <MessageSquare className="w-5 h-5 text-blue-600" />
                          </div>

                          <div>
                            <p className="font-bold">
                              {getCustomerName(review)}
                            </p>

                            <p className="text-sm text-gray-500">
                              {new Date(
                                review.createdAt
                              ).toLocaleString()}
                            </p>
                          </div>
                        </div>

                      </div>

                      <div>
                        {renderStars(review.rating)}
                      </div>

                    </div>

                    <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                      <Package className="w-4 h-4" />

                      <span>
                        Product:{" "}
                        <span className="font-semibold">
                          {review.product.name}
                        </span>
                      </span>
                    </div>

                    {review.comment ? (
                      <div className="mt-4 rounded-lg bg-white border p-4">

                        <p className="text-gray-700">
                          {review.comment}
                        </p>

                      </div>
                    ) : (
                      <p className="mt-4 text-sm italic text-gray-500">
                        Customer left a rating without a comment.
                      </p>
                    )}

                  </div>
                ))}

              </div>
            )}

          </CardContent>

        </Card>

      </div>

    </div>
  );
}