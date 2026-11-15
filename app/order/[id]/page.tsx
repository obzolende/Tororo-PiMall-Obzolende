"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import PiPaymentButton from "@/components/pi/PiPaymentButton";
import { CheckCircle, Receipt, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface OrderItem {
  id: string;
  quantity: number;
  unitPiPrice: number | string | null;
  product: {
    id: string;
    name: string;
  };
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number | string | null;
  totalPi: number | string | null;
  items: OrderItem[];
}

interface ReviewState {
  rating: number;
  comment: string;
  submitting: boolean;
  message: string;
}

export default function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  const [reviews, setReviews] = useState<
    Record<string, ReviewState>
  >({});

  useEffect(() => {
    loadOrder();
  }, [id]);

  async function loadOrder() {
    try {
      const response = await fetch(
        `/api/orders/${id}`
      );

      const data = await response.json();

      console.log(
        "Order API response:",
        data
      );

      if (!response.ok) {
        throw new Error(
          data?.message ??
            "Unable to load order."
        );
      }

      const orderData =
        data?.order ?? data;

      if (!orderData?.id) {
        throw new Error(
          "Invalid order data received."
        );
      }

      setOrder(orderData);

      const initialReviews: Record<
        string,
        ReviewState
      > = {};

      for (const item of orderData.items ?? []) {
        initialReviews[item.product.id] = {
          rating: 0,
          comment: "",
          submitting: false,
          message: "",
        };
      }

      setReviews(initialReviews);
    } catch (error) {
      console.error(
        "Order loading error:",
        error
      );

      setOrder(null);
    } finally {
      setLoading(false);
    }
  }

  function updateReview(
    productId: string,
    changes: Partial<ReviewState>
  ) {
    setReviews((current) => ({
      ...current,
      [productId]: {
        ...current[productId],
        ...changes,
      },
    }));
  }

  async function submitReview(
    productId: string
  ) {
    const review = reviews[productId];

    if (!review) {
      return;
    }

    if (review.rating < 1) {
      updateReview(productId, {
        message:
          "Please select a rating from 1 to 5 stars.",
      });

      return;
    }

    updateReview(productId, {
      submitting: true,
      message: "",
    });

    try {
      const response = await fetch(
        "/api/reviews",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productId,
            rating: review.rating,
            comment: review.comment,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ??
            "Unable to submit review."
        );
      }

      updateReview(productId, {
        submitting: false,
        message:
          "Review submitted successfully.",
      });
    } catch (error) {
      console.error(
        "Review submission error:",
        error
      );

      updateReview(productId, {
        submitting: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to submit review.",
      });
    }
  }

  function renderStars(
    productId: string
  ) {
    const rating =
      reviews[productId]?.rating ?? 0;

    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(
          (star) => (
            <button
              key={star}
              type="button"
              onClick={() =>
                updateReview(
                  productId,
                  {
                    rating: star,
                    message: "",
                  }
                )
              }
              className="p-1"
              aria-label={`Rate ${star} stars`}
            >
              <Star
                className={`w-7 h-7 ${
                  star <= rating
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }`}
              />
            </button>
          )
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <Card>
          <CardContent className="py-10 text-center">
            Loading order...
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <Card>
          <CardContent className="py-10 text-center">

            <p className="text-gray-500">
              Order not found.
            </p>

            <Link href="/orders">
              <Button className="mt-4">
                Back to My Orders
              </Button>
            </Link>

          </CardContent>
        </Card>
      </div>
    );
  }

  const totalAmount =
    order.totalAmount != null
      ? Number(order.totalAmount)
      : 0;

  const totalPi =
    order.totalPi != null
      ? Number(order.totalPi)
      : 0;

  const isPaid =
    order.status === "CONFIRMED" ||
    order.status === "PROCESSING" ||
    order.status === "SHIPPED" ||
    order.status === "DELIVERED";

  const isDelivered =
    order.status === "DELIVERED";

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">

      <Card>

        <CardHeader className="text-center">

          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />

          <CardTitle className="text-3xl">
            Order Details
          </CardTitle>

        </CardHeader>

        <CardContent className="space-y-6">

          {/* Order information */}

          <div className="space-y-4">

            <div className="flex justify-between">
              <span className="font-medium">
                Order Number
              </span>

              <span>
                {order.orderNumber}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="font-medium">
                Status
              </span>

              <span className="font-semibold text-blue-600">
                {order.status}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="font-medium">
                Total (UGX)
              </span>

              <span>
                {totalAmount.toLocaleString()}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="font-medium">
                Total (Pi)
              </span>

              <span className="font-bold text-purple-600">
                π {totalPi.toFixed(2)}
              </span>
            </div>

          </div>

          {/* Products */}

          {order.items &&
            order.items.length > 0 && (
              <div className="space-y-4">

                <h2 className="text-xl font-bold">
                  Products
                </h2>

                {order.items.map(
                  (item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border bg-gray-50 p-5"
                    >

                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                        <div>
                          <h3 className="font-bold text-lg">
                            {item.product.name}
                          </h3>

                          <p className="text-sm text-gray-500">
                            Quantity:{" "}
                            {item.quantity}
                          </p>

                          {item.unitPiPrice != null && (
                            <p className="text-sm text-purple-600 font-semibold">
                              π{" "}
                              {Number(
                                item.unitPiPrice
                              ).toFixed(2)}{" "}
                              each
                            </p>
                          )}
                        </div>

                        {isDelivered && (
                          <div className="w-full md:w-auto">
                            <p className="font-semibold mb-2">
                              Rate this product
                            </p>

                            {renderStars(
                              item.product.id
                            )}
                          </div>
                        )}

                      </div>

                      {/* Review form */}

                      {isDelivered && (
                        <div className="mt-5 border-t pt-5">

                          <label
                            htmlFor={`review-${item.product.id}`}
                            className="block font-medium mb-2"
                          >
                            Your comment
                          </label>

                          <textarea
                            id={`review-${item.product.id}`}
                            value={
                              reviews[
                                item.product.id
                              ]?.comment ?? ""
                            }
                            onChange={(event) =>
                              updateReview(
                                item.product.id,
                                {
                                  comment:
                                    event.target
                                      .value,
                                  message: "",
                                }
                              )
                            }
                            placeholder="Share your experience with this product..."
                            rows={4}
                            className="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-yellow-400"
                          />

                          <div className="mt-3 flex flex-col md:flex-row md:items-center gap-3">

                            <Button
                              type="button"
                              onClick={() =>
                                submitReview(
                                  item.product.id
                                )
                              }
                              disabled={
                                reviews[
                                  item.product.id
                                ]?.submitting
                              }
                            >
                              {reviews[
                                item.product.id
                              ]?.submitting
                                ? "Submitting..."
                                : "Submit Review"}
                            </Button>

                            {reviews[
                              item.product.id
                            ]?.message && (
                              <p
                                className={`text-sm font-medium ${
                                  reviews[
                                    item.product.id
                                  ]?.message.includes(
                                    "successfully"
                                  )
                                    ? "text-green-600"
                                    : "text-red-600"
                                }`}
                              >
                                {
                                  reviews[
                                    item.product.id
                                  ]?.message
                                }
                              </p>
                            )}

                          </div>

                        </div>
                      )}

                    </div>
                  )
                )}

              </div>
            )}

          {/* Payment and navigation */}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {!isPaid && (
              <PiPaymentButton
                orderId={order.id}
                amount={totalPi}
                memo={`Payment for ${order.orderNumber}`}
                onSuccess={() => {
                  window.location.reload();
                }}
              />
            )}

            {isPaid && (
              <div className="flex items-center justify-center rounded-md bg-green-50 px-4 py-3 text-green-700 font-semibold">
                Payment Confirmed
              </div>
            )}

            <Link href="/shop">
              <Button className="w-full">
                Continue Shopping
              </Button>
            </Link>

            <Link href="/orders">
              <Button
                variant="outline"
                className="w-full"
              >
                <Receipt className="w-4 h-4 mr-2" />
                My Orders
              </Button>
            </Link>

          </div>

        </CardContent>

      </Card>

    </div>
  );
}