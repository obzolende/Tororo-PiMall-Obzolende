"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";

type SellerOrderDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default function SellerOrderDetailsPage({
  params,
}: SellerOrderDetailsPageProps) {
  const { id } = use(params);

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function loadOrder() {
    try {
      setLoading(true);

      const response = await fetch(`/api/seller/orders/${id}`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Failed to load order.");
      }

      setOrder(data);
    } catch (error) {
      console.error("Seller order details error:", error);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrder();
  }, [id]);

  async function updateStatus(status: string) {
    try {
      const response = await fetch(`/api/seller/orders/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Failed to update order.");
      }

      setOrder(data);

      alert(`Order status updated to ${status}.`);
    } catch (error) {
      console.error("Update order status error:", error);
      alert("Unable to update order.");
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading order...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-lg">Order not found.</p>

        <Link href="/seller/orders">
          <Button>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Seller Orders
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">
            Seller Order Details
          </h1>

          <Link href="/seller/orders">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{order.orderNumber}</CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Buyer information */}
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h2 className="mb-2 font-semibold">
                  Buyer
                </h2>

                <p>
                  {order.user?.firstName}{" "}
                  {order.user?.lastName}
                </p>

                <p>{order.user?.email}</p>

                <p>{order.user?.phone}</p>
              </div>

              {/* Order information */}
              <div>
                <h2 className="mb-2 font-semibold">
                  Order
                </h2>

                <p>
                  Status:{" "}
                  <span className="font-semibold">
                    {order.status}
                  </span>
                </p>

                <p>
                  Total Pi: π{" "}
                  {Number(order.totalPi ?? 0).toFixed(2)}
                </p>

                <p>
                  Total UGX:{" "}
                  {Number(order.totalAmount ?? 0).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Products */}
            <div>
              <h2 className="mb-4 font-semibold">
                Products
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full border">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-3 text-left">
                        Product
                      </th>

                      <th className="p-3 text-left">
                        Qty
                      </th>

                      <th className="p-3 text-left">
                        Pi
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {Array.isArray(order.items) &&
                    order.items.length > 0 ? (
                      order.items.map((item: any) => (
                        <tr
                          key={item.id}
                          className="border-t"
                        >
                          <td className="p-3">
                            {item.product?.name ||
                              "Product"}
                          </td>

                          <td className="p-3">
                            {item.quantity}
                          </td>

                          <td className="p-3">
                            π{" "}
                            {Number(
                              item.unitPiPrice ?? 0
                            ).toFixed(2)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={3}
                          className="p-4 text-center text-gray-500"
                        >
                          No products found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Escrow */}
            {order.escrow && (
              <div className="rounded-lg border bg-green-50 p-4">
                <h2 className="mb-2 font-semibold">
                  Payment / Escrow
                </h2>

                <p>
                  Escrow Status:{" "}
                  <span className="font-semibold">
                    {order.escrow.status}
                  </span>
                </p>

                <p>
                  Escrow Amount: π{" "}
                  {Number(
                    order.escrow.amountPi ?? 0
                  ).toFixed(2)}
                </p>
              </div>
            )}

            {/* Seller actions */}
            <div>
              <h2 className="mb-4 font-semibold">
                Order Actions
              </h2>

              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={() =>
                    updateStatus("CONFIRMED")
                  }
                >
                  Accept Order
                </Button>

                <Button
                  variant="secondary"
                  onClick={() =>
                    updateStatus("PROCESSING")
                  }
                >
                  Processing
                </Button>

                <Button
                  variant="secondary"
                  onClick={() =>
                    updateStatus("SHIPPED")
                  }
                >
                  Shipped
                </Button>

                <Button
                  variant="secondary"
                  onClick={() =>
                    updateStatus("DELIVERED")
                  }
                >
                  Delivered
                </Button>

                <Button
                  variant="destructive"
                  onClick={() =>
                    updateStatus("CANCELLED")
                  }
                >
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}