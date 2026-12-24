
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
  Search,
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
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      const response = await fetch("/api/seller-center/orders");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Unable to load seller orders.");
      }

      const normalizedOrders = Array.isArray(data)
        ? data.map((order: any) => ({
            ...order,
            buyer: order.buyer ?? {
              id: order.user?.id ?? "",
              name: [order.user?.firstName, order.user?.lastName]
                .filter(Boolean)
                .join(" ") || null,
              email: order.user?.email ?? null,
            },
          }))
        : [];

      setOrders(normalizedOrders);
    } catch (error) {
      console.error("Seller Orders Error:", error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(
    orderId: string,
    newStatus: string
  ) {
    const previousOrders = orders;

    setUpdatingOrderId(orderId);

    try {
      const response = await fetch("/api/seller/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId,
          status: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Could not update order status."
        );
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );

      alert("Order status updated successfully!");
    } catch (error) {
      setOrders(previousOrders);

      console.error("Order status update error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Failed to update order status."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case "CONFIRMED":
        return <CheckCircle className="h-5 w-5 text-green-600" />;

      case "PROCESSING":
        return <Package className="h-5 w-5 text-blue-600" />;

      case "SHIPPED":
        return <Truck className="h-5 w-5 text-purple-600" />;

      case "DELIVERED":
        return <CheckCircle className="h-5 w-5 text-green-600" />;

      default:
        return <Clock className="h-5 w-5 text-yellow-600" />;
    }
  }

  function getStatusLabel(status: string) {
    switch (status) {
      case "PENDING":
        return "Pending";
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

  const filteredOrders = orders.filter((order) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      !search ||
      [
        order.orderNumber,
        order.buyer?.name,
        order.buyer?.email,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(search)
      );

    const matchesStatus =
      statusFilter === "ALL" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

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
        <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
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

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />

            <input
              type="text"
              placeholder="Search order number or customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border bg-white py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg border bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Orders</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PROCESSING">Processing</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-gray-400" />

              <h2 className="text-2xl font-bold">
                No Orders Found
              </h2>

              <p className="mt-3 text-gray-600">
                {searchTerm || statusFilter !== "ALL"
                  ? "No orders match your search or selected filter."
                  : "You have not received any orders yet."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <Card key={order.id} className="shadow-lg">
                <CardHeader>
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <CardTitle>
                        {order.orderNumber}
                      </CardTitle>

                      <p className="mt-1 text-sm text-gray-500">
                        {new Date(order.createdAt).toLocaleString()}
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
                        {order.buyer?.name || "Customer"}
                      </p>

                      <p className="text-sm text-gray-500">
                        {order.buyer?.email || "No email"}
                      </p>
                    </div>

                    <div>
                      <h3 className="font-semibold">
                        Order Total
                      </h3>

                      <p className="mt-2 text-xl font-bold text-purple-600">
                        π{" "}
                        {order.totalPi != null
                          ? Number(order.totalPi).toFixed(2)
                          : "0.00"}
                      </p>

                      <p className="text-sm text-gray-500">
                        UGX{" "}
                        {order.totalAmount != null
                          ? Number(order.totalAmount).toLocaleString()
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
                                  Number(item.unitPiPrice) *
                                  item.quantity
                                ).toFixed(2)
                              : "0.00"}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link href={`/seller-center/orders/${order.id}`}>
  View Details
</Link>

                    <select
                      value={order.status}
                      disabled={updatingOrderId === order.id}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value)
                      }
                      className="rounded-lg border bg-white px-4 py-2 text-sm disabled:opacity-50"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="PROCESSING">Processing</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>

                    {updatingOrderId === order.id && (
                      <span className="text-sm text-gray-500">
                        Updating...
                      </span>
                    )}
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
