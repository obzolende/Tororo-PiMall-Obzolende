"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Wallet,
  CheckCircle,
  Clock,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface RecentEarning {
  id: string;
  orderNumber: string;
  status: string;
  createdAt: string;
  piAmount: number;
  ugxAmount: number;
}

interface EarningsData {
  totalSalesPi: number;
  totalSalesUgx: number;
  deliveredSalesPi: number;
  deliveredSalesUgx: number;
  pendingSalesPi: number;
  pendingSalesUgx: number;
  sellerEarningsPi: number;
  sellerEarningsUgx: number;
  totalOrders: number;
  deliveredOrders: number;
  pendingOrders: number;
  recentEarnings: RecentEarning[];
}

export default function SellerEarningsPage() {
  const [earnings, setEarnings] =
    useState<EarningsData | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEarnings() {
      try {
        const response = await fetch(
          "/api/seller/earnings"
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "Unable to load seller earnings."
          );
        }

        setEarnings(data);
      } catch (error) {
        console.error(
          "Seller Earnings Error:",
          error
        );
      } finally {
        setLoading(false);
      }
    }

    loadEarnings();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-xl font-semibold">
          Loading Seller Earnings...
        </p>
      </div>
    );
  }

  if (!earnings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <Card className="w-full max-w-md">
          <CardContent className="py-10 text-center">
            <p className="text-red-600 font-semibold">
              Unable to load seller earnings.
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
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-yellow-50">
      <div className="container mx-auto px-4 py-8">

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold">
              Seller Earnings
            </h1>

            <p className="mt-2 text-gray-600">
              Track your sales and earnings from completed orders.
            </p>
          </div>

          <Link href="/seller-center">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Seller Center
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">

          <Card className="border-green-200">
            <CardContent className="p-6">

              <Wallet className="w-9 h-9 text-green-600 mb-3" />

              <p className="text-sm text-gray-500">
                Seller Earnings
              </p>

              <p className="text-3xl font-bold text-green-600">
                π {earnings.sellerEarningsPi.toFixed(2)}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                UGX{" "}
                {earnings.sellerEarningsUgx.toLocaleString()}
              </p>

            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">

              <TrendingUp className="w-9 h-9 text-purple-600 mb-3" />

              <p className="text-sm text-gray-500">
                Total Sales
              </p>

              <p className="text-3xl font-bold text-purple-600">
                π {earnings.totalSalesPi.toFixed(2)}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                UGX{" "}
                {earnings.totalSalesUgx.toLocaleString()}
              </p>

            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">

              <ShoppingCart className="w-9 h-9 text-blue-600 mb-3" />

              <p className="text-sm text-gray-500">
                Total Orders
              </p>

              <p className="text-3xl font-bold text-blue-600">
                {earnings.totalOrders}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {earnings.deliveredOrders} delivered
              </p>

            </CardContent>
          </Card>

        </div>

        <Card className="mb-8">

          <CardHeader>
            <CardTitle>
              Earnings Status
            </CardTitle>
          </CardHeader>

          <CardContent>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div className="rounded-xl border bg-green-50 p-6">

                <CheckCircle className="w-8 h-8 text-green-600 mb-3" />

                <p className="text-sm text-gray-600">
                  Delivered Sales
                </p>

                <p className="text-2xl font-bold text-green-600">
                  π {earnings.deliveredSalesPi.toFixed(2)}
                </p>

                <p className="text-sm text-gray-500 mt-1">
                  UGX{" "}
                  {earnings.deliveredSalesUgx.toLocaleString()}
                </p>

              </div>

              <div className="rounded-xl border bg-yellow-50 p-6">

                <Clock className="w-8 h-8 text-yellow-600 mb-3" />

                <p className="text-sm text-gray-600">
                  Pending Sales
                </p>

                <p className="text-2xl font-bold text-yellow-600">
                  π {earnings.pendingSalesPi.toFixed(2)}
                </p>

                <p className="text-sm text-gray-500 mt-1">
                  UGX{" "}
                  {earnings.pendingSalesUgx.toLocaleString()}
                </p>

              </div>

            </div>

          </CardContent>
        </Card>

        <Card>

          <CardHeader>
            <CardTitle>
              Recent Earnings
            </CardTitle>
          </CardHeader>

          <CardContent>

            {earnings.recentEarnings.length === 0 ? (
              <div className="py-10 text-center">

                <Wallet className="w-12 h-12 mx-auto text-gray-400 mb-3" />

                <p className="text-gray-500">
                  No earnings yet.
                </p>

              </div>
            ) : (
              <div className="space-y-3">

                {earnings.recentEarnings.map(
                  (earning) => (
                    <div
                      key={earning.id}
                      className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-lg border bg-gray-50 p-4"
                    >

                      <div>

                        <p className="font-semibold">
                          {earning.orderNumber}
                        </p>

                        <p className="text-sm text-gray-500">
                          {new Date(
                            earning.createdAt
                          ).toLocaleString()}
                        </p>

                        <p className="mt-1 text-sm font-medium">
                          Status: {earning.status}
                        </p>

                      </div>

                      <div className="text-left md:text-right">

                        <p className="font-bold text-purple-600">
                          π {earning.piAmount.toFixed(2)}
                        </p>

                        <p className="text-sm text-gray-500">
                          UGX{" "}
                          {earning.ugxAmount.toLocaleString()}
                        </p>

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