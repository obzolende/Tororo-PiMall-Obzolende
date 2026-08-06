"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle, ShoppingBag, Receipt } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function OrderPage({
  params,
}: {
  params: { id: string };
}) {
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, []);

  async function loadOrder() {
    try {
      const response = await fetch(`/api/orders/${params.id}`);
      const data = await response.json();
      setOrder(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading order...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Order not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto max-w-3xl px-4 py-10">

        <Card>

          <CardHeader className="text-center">

            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />

            <CardTitle className="text-3xl">
              Order Created Successfully
            </CardTitle>

          </CardHeader>

          <CardContent className="space-y-6">

            <div className="space-y-4">
                          <div className="flex justify-between">
                <span className="font-medium">Order Number</span>
                <span>{order.orderNumber}</span>
              </div>

              <div className="flex justify-between">
                <span className="font-medium">Status</span>
                <span className="font-semibold text-blue-600">
                  {order.status}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="font-medium">Total (UGX)</span>
                <span>
                  {Number(order.totalAmount).toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="font-medium">Total (Pi)</span>
                <span className="font-bold text-purple-600">
                  π {Number(order.totalPi).toFixed(2)}
                </span>
              </div>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <Link href="/shop">
                <Button className="w-full">
                  <ShoppingBag className="w-4 h-4 mr-2" />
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

    </div>
  );
}