"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface SellerOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalPi: number | string | null;
  totalAmount: number | string | null;
  createdAt: string;
  items: {
    id: string;
    quantity: number;
    unitPiPrice: number | string | null;
    product: {
      id: string;
      name: string;
    };
  }[];
  buyer: {
    id: string;
    name: string | null;
    email: string | null;
  };
}

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      const response = await fetch(
        "/api/seller-center/orders"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Unable to load seller orders."
        );
      }

      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Seller Orders Error:", error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case "CONFIRMED":
        return (
          <CheckCircle className="h-5 w-5 text-green-600" />
        );

      case "PROCESSING":
        return (
          <Package className="h-5 w-5 text-blue-600" />
        );

      case "SHIPPED":
        return (
          <Truck className="h-5 w-5 text-purple-600" />
        );

      case "DELIVERED":
        return (
          <CheckCircle className="h-5 w-5 text-green-600" />
        );

      default:
        return (
          <Clock className="h-5 w-5 text-yellow-600" />
        );
    }
  }

  function getStatusLabel(status: string) {
    switch (status) {
      case "CONFIRMED":
        return "Confirmed";

      case "PROCESSING":
        return "Processing";

      case "SHIPPED":
        return "Shipped";

      case "DELIVERED":
        return "Delivered";

      case "CANCELLED":
        return "Cancelled";

      default:
        return status;
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-xl font-semibold">
          Loading Seller Orders...
        </p>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100">
      <div className="container mx-auto px-6 py-10">

        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">
              Seller Orders
            </h1>

            <p className="mt-2 text-gray-600">
              Manage orders for products sold by your businesses.
            </p>
          </div>

          <Link href="/seller-center">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Seller Center
            </Button>
          </Link>
        </div>

        {orders.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">

              <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-gray-400" />

              <h2 className="text-2xl font-bold">
                No Orders Found
              </h2>

              <p className="mt-3 text-gray-600">
                No customers have ordered your products yet.
              </p>

            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">

            {orders.map((order) => (
              <Card
                key={order.id}
                className="shadow-lg"
              >
                <CardHeader>

                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                    <div>
                      <CardTitle>
                        {order.orderNumber}
                      </CardTitle>

                      <p className="mt-1 text-sm text-gray-500">
                        {new Date(
                          order.createdAt
                        ).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 font-semibold">
                      {getStatusIcon(order.status)}

                      <span>
                        {getStatusLabel(order.status)}
                      </span>
                    </div>

                  </div>

                </CardHeader>

                <CardContent>

                  <div className="grid gap-6 md:grid-cols-2">

                    <div>
                      <h3 className="font-semibold">
                        Customer
                      </h3>

                      <p className="mt-2 text-gray-600">
                        {order.buyer?.name ||
                          "Customer"}
                      </p>

                      <p className="text-sm text-gray-500">
                        {order.buyer?.email ||
                          "No email"}
                      </p>
                    </div>

                    <div>
                      <h3 className="font-semibold">
                        Order Total
                      </h3>

                      <p className="mt-2 text-xl font-bold text-purple-600">
                        π{" "}
                        {order.totalPi != null
                          ? Number(
                              order.totalPi
                            ).toFixed(2)
                          : "0.00"}
                      </p>

                      <p className="text-sm text-gray-500">
                        UGX{" "}
                        {order.totalAmount != null
                          ? Number(
                              order.totalAmount
                            ).toLocaleString()
                          : "0"}
                      </p>
                    </div>

                  </div>

                  <div className="mt-6">

                    <h3 className="mb-3 font-semibold">
                      Products
                    </h3>

                    <div className="space-y-3">

                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-lg border bg-gray-50 p-4"
                        >

                          <div>
                            <p className="font-medium">
                              {item.product.name}
                            </p>

                            <p className="text-sm text-gray-500">
                              Quantity: {item.quantity}
                            </p>
                          </div>

                          <p className="font-semibold text-purple-600">
                            π{" "}
                            {item.unitPiPrice != null
                              ? (
                                  Number(
                                    item.unitPiPrice
                                  ) *
                                  item.quantity
                                ).toFixed(2)
                              : "0.00"}
                          </p>

                        </div>
                      ))}

                    </div>

                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">

  {order.status === "CONFIRMED" && (
    <Button
      onClick={async () => {
        try {
          const response = await fetch(
            `/api/seller-center/orders/${order.id}`,
            {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                status: "PROCESSING",
              }),
            }
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              data?.message || "Unable to process order."
            );
          }

          setOrders((currentOrders) =>
            currentOrders.map((currentOrder) =>
              currentOrder.id === order.id
                ? {
                    ...currentOrder,
                    status: "PROCESSING",
                  }
                : currentOrder
            )
          );

          alert("Order moved to Processing.");
        } catch (error: any) {
          console.error(error);
          alert(
            error?.message ||
              "Unable to process order."
          );
        }
      }}
    >
      Process Order
    </Button>
  )}

  {order.status === "PROCESSING" && (
    <Button
      onClick={async () => {
        try {
          const response = await fetch(
            `/api/seller-center/orders/${order.id}`,
            {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                status: "SHIPPED",
              }),
            }
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              data?.message || "Unable to ship order."
            );
          }

          setOrders((currentOrders) =>
            currentOrders.map((currentOrder) =>
              currentOrder.id === order.id
                ? {
                    ...currentOrder,
                    status: "SHIPPED",
                  }
                : currentOrder
            )
          );

          alert("Order marked as Shipped.");
        } catch (error: any) {
          console.error(error);
          alert(
            error?.message ||
              "Unable to ship order."
          );
        }
      }}
    >
      Mark Shipped
    </Button>
  )}

  {order.status === "SHIPPED" && (
    <Button
      onClick={async () => {
        try {
          const response = await fetch(
            `/api/seller-center/orders/${order.id}`,
            {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                status: "DELIVERED",
              }),
            }
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              data?.message ||
                "Unable to complete delivery."
            );
          }

          setOrders((currentOrders) =>
            currentOrders.map((currentOrder) =>
              currentOrder.id === order.id
                ? {
                    ...currentOrder,
                    status: "DELIVERED",
                  }
                : currentOrder
            )
          );

          alert("Order marked as Delivered.");
        } catch (error: any) {
          console.error(error);
          alert(
            error?.message ||
              "Unable to mark order as delivered."
          );
        }
      }}
    >
      Mark Delivered
    </Button>
  )}

  <Link href={`/order/${order.id}`}>
    <Button variant="outline">
      View Details
    </Button>
  </Link>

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