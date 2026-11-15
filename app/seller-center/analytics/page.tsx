"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle,
  Clock,
  Package,
  ShoppingCart,
  Truck,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface RecentOrder {
  id: string;
  orderNumber: string;
  status: string;
  createdAt: string;
}

interface Analytics {
  totalOrders: number;
  completedOrders: number;
  totalPiSales: number;
  totalUgxSales: number;
  confirmedSales: number;
  processingSales: number;
  shippedSales: number;
  deliveredSales: number;
  recentOrders: RecentOrder[];
}

export default function SellerAnalyticsPage() {
  const [analytics, setAnalytics] =
    useState<Analytics | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const response = await fetch(
          "/api/seller/analytics"
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "Unable to load analytics."
          );
        }

        setAnalytics(data);
      } catch (error) {
        console.error(
          "Analytics loading error:",
          error
        );
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-xl font-semibold">
          Loading Seller Analytics...
        </p>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <Card className="max-w-md w-full">
          <CardContent className="py-10 text-center">
            <p className="text-red-600 font-semibold">
              Unable to load seller analytics.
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">

      <div className="container mx-auto px-4 py-8">

        {/* Header */}

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

          <div>
            <h1 className="text-4xl font-bold">
              Seller Analytics
            </h1>

            <p className="mt-2 text-gray-600">
              Track your sales, orders and Pi
              performance.
            </p>
          </div>

          <Link href="/seller-center">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Seller Center
            </Button>
          </Link>

        </div>

        {/* Main Statistics */}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

          <Card>
            <CardContent className="p-6">

              <ShoppingCart className="w-8 h-8 text-blue-600 mb-3" />

              <p className="text-sm text-gray-500">
                Total Orders
              </p>

              <p className="text-3xl font-bold">
                {analytics.totalOrders}
              </p>

            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">

              <CheckCircle className="w-8 h-8 text-green-600 mb-3" />

              <p className="text-sm text-gray-500">
                Completed Orders
              </p>

              <p className="text-3xl font-bold">
                {analytics.completedOrders}
              </p>

            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">

              <Wallet className="w-8 h-8 text-purple-600 mb-3" />

              <p className="text-sm text-gray-500">
                Pi Sales
              </p>

              <p className="text-3xl font-bold text-purple-600">
                π{" "}
                {analytics.totalPiSales.toFixed(2)}
              </p>

            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">

              <BarChart3 className="w-8 h-8 text-orange-600 mb-3" />

              <p className="text-sm text-gray-500">
                UGX Sales
              </p>

              <p className="text-3xl font-bold text-orange-600">
                {analytics.totalUgxSales.toLocaleString()}
              </p>

            </CardContent>
          </Card>

        </div>

        {/* Sales By Status */}

        <Card className="mb-8">

          <CardHeader>
            <CardTitle>
              Sales by Order Status
            </CardTitle>
          </CardHeader>

          <CardContent>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

              <div className="rounded-xl border bg-blue-50 p-5">

                <Clock className="w-7 h-7 text-blue-600 mb-2" />

                <p className="text-sm text-gray-600">
                  Confirmed Sales
                </p>

                <p className="text-2xl font-bold text-blue-600">
                  π{" "}
                  {analytics.confirmedSales.toFixed(2)}
                </p>

              </div>

              <div className="rounded-xl border bg-indigo-50 p-5">

                <Package className="w-7 h-7 text-indigo-600 mb-2" />

                <p className="text-sm text-gray-600">
                  Processing Sales
                </p>

                <p className="text-2xl font-bold text-indigo-600">
                  π{" "}
                  {analytics.processingSales.toFixed(2)}
                </p>

              </div>

              <div className="rounded-xl border bg-purple-50 p-5">

                <Truck className="w-7 h-7 text-purple-600 mb-2" />

                <p className="text-sm text-gray-600">
                  Shipped Sales
                </p>

                <p className="text-2xl font-bold text-purple-600">
                  π{" "}
                  {analytics.shippedSales.toFixed(2)}
                </p>

              </div>

              <div className="rounded-xl border bg-green-50 p-5">

                <CheckCircle className="w-7 h-7 text-green-600 mb-2" />

                <p className="text-sm text-gray-600">
                  Delivered Sales
                </p>

                <p className="text-2xl font-bold text-green-600">
                  π{" "}
                  {analytics.deliveredSales.toFixed(2)}
                </p>

              </div>

            </div>

          </CardContent>

        </Card>

        {/* Recent Orders */}

        <Card>

          <CardHeader>
            <CardTitle>
              Recent Orders
            </CardTitle>
          </CardHeader>

          <CardContent>

            {analytics.recentOrders.length === 0 ? (
              <div className="py-10 text-center">

                <ShoppingCart className="w-12 h-12 mx-auto text-gray-400 mb-3" />

                <p className="text-gray-500">
                  No orders yet.
                </p>

              </div>
            ) : (
              <div className="space-y-3">

                {analytics.recentOrders.map(
                  (order) => (
                    <div
                      key={order.id}
                      className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 rounded-lg border bg-gray-50 p-4"
                    >

                      <div>

                        <p className="font-semibold">
                          {order.orderNumber}
                        </p>

                        <p className="text-sm text-gray-500">
                          {new Date(
                            order.createdAt
                          ).toLocaleString()}
                        </p>

                      </div>

                      <div className="flex items-center gap-3">

                        <span className="font-semibold">
                          {order.status}
                        </span>

                        <Link
                          href={`/order/${order.id}`}
                        >
                          <Button
                            variant="outline"
                            size="sm"
                          >
                            View
                          </Button>
                        </Link>

                      </div>

                    </div>
                  )
                )}

              </div>
            )}

          </CardContent>

        </Card>

      </div>

    </div>
  );
}