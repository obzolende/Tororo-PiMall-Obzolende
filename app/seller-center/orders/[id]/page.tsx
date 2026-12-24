
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Package,
  User,
  CreditCard,
  ShieldCheck,
  Truck,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
} from "lucide-react";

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
  unitPrice: number | string;
  unitPiPrice: number | string | null;
  product: {
    id: string;
    name: string;
    description: string;
    sku: string | null;
    image: string | null;
    business: {
      id: string;
      name: string;
      phone: string;
      email: string | null;
      logo: string | null;
    };
    category: {
      id: string;
      name: string;
    };
  };
}

interface SellerOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number | string;
  totalPi: number | string;
  subtotalPi: number | string;
  shippingPi: number | string;
  createdAt: string;
  updatedAt: string;
  buyer: {
    id: string;
    name: string | null;
    email: string | null;
    phone: string | null;
  };
  items: OrderItem[];
  payments: {
    id: string;
    paymentId: string;
    transactionId: string | null;
    amountPi: number | string;
    status: string;
    verifiedAt: string | null;
    completedAt: string | null;
    createdAt: string;
  }[];
  escrows: {
    id: string;
    sellerId: string;
    businessId: string | null;
    amountPi: number | string;
    status: string;
    paymentId: string | null;
    transactionId: string | null;
    createdAt: string;
    business: {
      id: string;
      name: string;
      phone: string;
      email: string | null;
      logo: string | null;
    } | null;
    payment: {
      id: string;
      status: string;
      amountPi: number | string;
      transactionId: string | null;
    } | null;
  }[];
}

const formatMoney = (value: number | string | null | undefined) =>
  Number(value ?? 0).toLocaleString("en-UG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatDate = (value: string | null | undefined) => {
  if (!value) return "Not available";

  return new Date(value).toLocaleString("en-UG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function SellerOrderDetailsPage() {
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<SellerOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/seller-center/orders/${orderId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load order details."
        );
      }

      setOrder(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load order details."
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId, loadOrder]);

  const updateStatus = async (status: string) => {
    if (!order) return;

    const confirmed = window.confirm(
      `Are you sure you want to change this order to ${status}?`
    );

    if (!confirmed) return;

    try {
      setUpdating(true);

      const response = await fetch(
        `/api/seller-center/orders/${order.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update order."
        );
      }

      await loadOrder();
      alert("Order status updated successfully.");
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to update order status."
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
        Loading order details...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <Card>
          <CardContent className="p-8 text-center">
            <XCircle className="mx-auto mb-3 h-10 w-10 text-red-500" />
            <h2 className="text-xl font-semibold">
              Unable to load order
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {error || "Order not found."}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Button onClick={loadOrder}>
                Try Again
              </Button>
              <Button variant="outline" asChild>
                <Link href="/seller-center/orders">
                  Back to Orders
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusOptions = [
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/seller-center/orders">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Orders
            </Link>
          </Button>

          <h1 className="mt-4 text-2xl font-bold md:text-3xl">
            Order Details
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Order #{order.orderNumber}
          </p>
        </div>

        <div className="rounded-lg border px-4 py-3">
          <p className="text-xs text-muted-foreground">
            Order Status
          </p>
          <p className="mt-1 font-semibold">
            {order.status.replaceAll("_", " ")}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <Package className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-sm text-muted-foreground">
                Products
              </p>
              <p className="text-xl font-bold">
                {order.items.length}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <CreditCard className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-sm text-muted-foreground">
                Order Total
              </p>
              <p className="text-xl font-bold">
                π {formatMoney(order.totalPi)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <Clock className="h-8 w-8 text-orange-600" />
            <div>
              <p className="text-sm text-muted-foreground">
                Order Date
              </p>
              <p className="font-semibold">
                {formatDate(order.createdAt)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">
                Customer Name
              </p>
              <p className="font-medium">
                {order.buyer?.name || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">
                Email
              </p>
              <p className="font-medium">
                {order.buyer?.email || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">
                Phone
              </p>
              <p className="font-medium">
                {order.buyer?.phone || "Not provided"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5" />
              Order Fulfillment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Update the order's current fulfillment status.
            </p>

            <div className="flex flex-wrap gap-2">
              {statusOptions.map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant={
                    order.status === status
                      ? "default"
                      : "outline"
                  }
                  disabled={updating || order.status === status}
                  onClick={() => updateStatus(status)}
                >
                  {status.replaceAll("_", " ")}
                </Button>
              ))}
            </div>

            {updating && (
              <p className="text-sm text-muted-foreground">
                Updating order status...
              </p>
            )}

            <p className="text-xs text-muted-foreground">
              Last updated: {formatDate(order.updatedAt)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Products Ordered</CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 border-b pb-5 last:border-0 sm:flex-row"
            >
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                {item.product.image ? (
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Package className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
              </div>

              <div className="flex-1">
                <h3 className="font-semibold">
                  {item.product.name}
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  SKU: {item.product.sku || "N/A"}
                </p>

                <p className="text-sm text-muted-foreground">
                  Category: {item.product.category.name}
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  Seller: {item.product.business.name}
                </p>

                <p className="mt-2 text-sm">
                  Quantity: {item.quantity}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="font-semibold">
                  UGX{" "}
                  {formatMoney(
                    Number(item.unitPrice) * item.quantity
                  )}
                </p>

                <p className="text-sm text-muted-foreground">
                  π{" "}
                  {formatMoney(
                    Number(item.unitPiPrice) * item.quantity
                  )}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Per item: UGX {formatMoney(item.unitPrice)}
                </p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Information
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {order.payments.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No payment records found.
              </p>
            ) : (
              order.payments.map((payment) => (
                <div
                  key={payment.id}
                  className="space-y-2 rounded-lg border p-3"
                >
                  <div className="flex justify-between gap-3">
                    <span className="text-sm text-muted-foreground">
                      Payment Status
                    </span>
                    <span className="font-semibold">
                      {payment.status}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-sm text-muted-foreground">
                      Amount
                    </span>
                    <span>π {formatMoney(payment.amountPi)}</span>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">
                      Transaction ID
                    </p>
                    <p className="break-all text-sm">
                      {payment.transactionId || "Not available"}
                    </p>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Completed: {formatDate(payment.completedAt)}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              Seller Escrow
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {order.escrows.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No escrow records found for this seller.
              </p>
            ) : (
              order.escrows.map((escrow) => (
                <div
                  key={escrow.id}
                  className="space-y-2 rounded-lg border p-3"
                >
                  <div className="flex justify-between gap-3">
                    <span className="text-sm text-muted-foreground">
                      Escrow Status
                    </span>
                    <span className="font-semibold">
                      {escrow.status}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-sm text-muted-foreground">
                      Amount Held
                    </span>
                    <span>
                      π {formatMoney(escrow.amountPi)}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">
                      Business
                    </p>
                    <p className="font-medium">
                      {escrow.business?.name || "Not available"}
                    </p>
                  </div>

                  <p className="break-all text-xs text-muted-foreground">
                    Transaction: {escrow.transactionId || "Not available"}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="text-sm text-muted-foreground">
              Order Subtotal
            </p>
            <p className="font-semibold">
              π {formatMoney(order.subtotalPi)}
            </p>

            <p className="mt-2 text-sm text-muted-foreground">
              Shipping
            </p>
            <p className="font-semibold">
              π {formatMoney(order.shippingPi)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm text-muted-foreground">
              Total Order Value
            </p>
            <p className="text-2xl font-bold">
              π {formatMoney(order.totalPi)}
            </p>
            <p className="text-sm text-muted-foreground">
              UGX {formatMoney(order.totalAmount)}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button variant="outline" asChild>
          <Link href="/seller-center/orders">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Return to Seller Orders
          </Link>
        </Button>
      </div>
    </div>
  );
}
