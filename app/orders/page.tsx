"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      const response = await fetch("/api/orders");
      const data = await response.json();

      setOrders(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading orders...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <div className="container mx-auto max-w-4xl px-4 py-8">

        <Card>

          <CardHeader>

            <CardTitle className="text-2xl">
              My Orders
            </CardTitle>

          </CardHeader>

          <CardContent className="space-y-4">
                      {orders.length === 0 ? (

              <div className="text-center py-10">

                <ShoppingBag className="w-12 h-12 mx-auto text-gray-400 mb-4" />

                <p className="text-gray-500">
                  You have not placed any orders yet.
                </p>

              </div>

            ) : (

              orders.map((order: any) => (

                <Card key={order.id}>

                  <CardContent className="py-4">

                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                      <div>

                        <p className="font-semibold">
                          {order.orderNumber}
                        </p>

                        <p className="text-sm text-gray-500">
                          {new Date(order.createdAt).toLocaleString()}
                        </p>

                        <p className="mt-2">
                          Status:
                          <span className="ml-2 font-semibold text-blue-600">
                            {order.status}
                          </span>
                        </p>

                      </div>

                      <div className="text-right">

                        <p className="text-lg font-bold text-purple-600">
                          π {Number(order.totalPi).toFixed(2)}
                        </p>

                        <Link href={`/order/${order.id}`}>

                          <Button className="mt-3">
                            View Details
                          </Button>

                        </Link>

                      </div>

                    </div>

                  </CardContent>

                </Card>

              ))

            )}

          </CardContent>

        </Card>

      </div>

    </div>
  );
}