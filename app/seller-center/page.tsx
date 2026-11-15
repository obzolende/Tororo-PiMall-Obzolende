"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Store,
  Package,
  ShoppingCart,
  Wallet,
  BarChart3,
  Star,
  Plus,
  Boxes,
  ClipboardList,
  Building2,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export default function SellerCenterPage() {
  const [dashboard, setDashboard] = useState({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    processingOrders: 0,
    shippedOrders: 0,
    deliveredOrders: 0,
    earnings: 0,
    rating: 5,
    businessesCount: 0,
    business: null as any,
  });

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await fetch("/api/seller/dashboard");
        const data = await res.json();

        if (res.ok) {
          setDashboard(data);
        } else {
          console.error("Seller dashboard error:", data);
        }
      } catch (error) {
        console.error(
          "Failed to load seller dashboard:",
          error
        );
      }
    }

    loadDashboard();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50">
      <div className="container mx-auto px-4 py-8">

        <Link href="/">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="bg-white rounded-xl shadow-xl p-8">

          {/* Header */}

          <div className="flex justify-center mb-4">
            <Store className="w-16 h-16 text-orange-600" />
          </div>

          <h1 className="text-4xl font-bold text-center mb-2">
            Seller Center
          </h1>

          <p className="text-center text-gray-600 mb-8">
            Manage your business, products, orders and earnings from one place.
          </p>

          {/* Business Summary */}

          <div className="bg-gradient-to-r from-orange-600 to-yellow-500 text-white rounded-xl p-6 mb-8 shadow-lg">

            <div className="flex flex-col md:flex-row md:justify-between md:items-center">

              <div>

                <h2 className="text-2xl font-bold">
                  {dashboard.business?.name || "My Business"}
                </h2>

                <p className="mt-2">
                  Status:
                  <span className="ml-2 font-semibold">
                    {dashboard.business?.status || "PENDING"}
                  </span>
                </p>

                <p className="mt-1">
                  Phone:{" "}
                  {dashboard.business?.phone || "Not Available"}
                </p>

                <p>
                  Category:{" "}
                  {dashboard.business?.category || "Not Assigned"}
                </p>

              </div>

              <div className="mt-6 md:mt-0 text-center">

                <div className="text-5xl font-bold">
                  {dashboard.earnings}
                </div>

                <div className="text-lg">
                  Pi Earnings
                </div>

              </div>

            </div>

          </div>

          {/* Main Statistics */}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

            <div className="bg-white rounded-xl shadow p-6 border">

              <p className="text-gray-500 text-sm">
                Products
              </p>

              <h2 className="text-3xl font-bold text-orange-600">
                {dashboard.totalProducts}
              </h2>

            </div>

            <div className="bg-white rounded-xl shadow p-6 border">

              <p className="text-gray-500 text-sm">
                Pending Orders
              </p>

              <h2 className="text-3xl font-bold text-blue-600">
                {dashboard.pendingOrders}
              </h2>

            </div>

            <div className="bg-white rounded-xl shadow p-6 border">

              <p className="text-gray-500 text-sm">
                Pi Earnings
              </p>

              <h2 className="text-3xl font-bold text-green-600">
                {dashboard.earnings} π
              </h2>

            </div>

            <div className="bg-white rounded-xl shadow p-6 border">

              <p className="text-gray-500 text-sm">
                Rating
              </p>

              <h2 className="text-3xl font-bold text-yellow-600">
                {dashboard.rating} ★
              </h2>

            </div>

          </div>

          {/* Order Status */}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

            <div className="bg-white rounded-xl shadow p-6 border">

              <p className="text-gray-500 text-sm">
                Total Orders
              </p>

              <h2 className="text-3xl font-bold text-gray-800">
                {dashboard.totalOrders}
              </h2>

            </div>

            <div className="bg-white rounded-xl shadow p-6 border">

              <p className="text-gray-500 text-sm">
                Processing
              </p>

              <h2 className="text-3xl font-bold text-blue-600">
                {dashboard.processingOrders}
              </h2>

            </div>

            <div className="bg-white rounded-xl shadow p-6 border">

              <p className="text-gray-500 text-sm">
                Shipped
              </p>

              <h2 className="text-3xl font-bold text-purple-600">
                {dashboard.shippedOrders}
              </h2>

            </div>

            <div className="bg-white rounded-xl shadow p-6 border">

              <p className="text-gray-500 text-sm">
                Delivered
              </p>

              <h2 className="text-3xl font-bold text-green-600">
                {dashboard.deliveredOrders}
              </h2>

            </div>

          </div>

          {/* Quick Actions */}

          <div className="bg-white rounded-xl shadow p-6 mb-8 border">

            <h2 className="text-2xl font-bold mb-6">
              Quick Actions
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

              <Link href="/seller-center/products/create">
                <Button className="w-full h-20 flex flex-col gap-2">
                  <Plus className="w-6 h-6" />
                  Add Product
                </Button>
              </Link>

              <Link href="/seller-center/products">
                <Button
                  variant="outline"
                  className="w-full h-20 flex flex-col gap-2"
                >
                  <Boxes className="w-6 h-6" />
                  My Products
                </Button>
              </Link>

              <Link href="/seller-center/my-businesses">
                <Button
                  variant="outline"
                  className="w-full h-20 flex flex-col gap-2"
                >
                  <Building2 className="w-6 h-6" />
                  My Business
                </Button>
              </Link>

              <Link href="/seller-center/orders">
                <Button
                  variant="outline"
                  className="w-full h-20 flex flex-col gap-2"
                >
                  <ClipboardList className="w-6 h-6" />
                  Orders
                </Button>
              </Link>

            </div>

          </div>

          {/* Seller Management Cards */}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

            {/* Products */}

            <div className="bg-orange-50 rounded-xl p-6 border">

              <Package className="w-10 h-10 text-orange-600 mb-3" />

              <h2 className="text-xl font-bold mb-2">
                Products
              </h2>

              <p>
                Total Products: {dashboard.totalProducts}
              </p>

              <Link href="/seller-center/products/create">
                <Button className="mt-4 w-full">
                  Add Product
                </Button>
              </Link>

            </div>

            {/* Orders */}

            <div className="bg-blue-50 rounded-xl p-6 border">

              <ShoppingCart className="w-10 h-10 text-blue-600 mb-3" />

              <h2 className="text-xl font-bold mb-2">
                Orders
              </h2>

              <p>
                Pending Orders: {dashboard.pendingOrders}
              </p>

              <Link href="/seller-center/orders">
                <Button className="mt-4 w-full">
                  View Orders
                </Button>
              </Link>

            </div>

            {/* Earnings */}

            <div className="bg-green-50 rounded-xl p-6 border">

              <Wallet className="w-10 h-10 text-green-600 mb-3" />

              <h2 className="text-xl font-bold mb-2">
                Earnings
              </h2>

              <p>
                Pi Balance: {dashboard.earnings} Pi
              </p>

              <Link href="/seller-center/earnings">
                <Button className="mt-4 w-full">
                  View Earnings
                </Button>
              </Link>

            </div>

            {/* Analytics */}

            <div className="bg-purple-50 rounded-xl p-6 border">

              <BarChart3 className="w-10 h-10 text-purple-600 mb-3" />

              <h2 className="text-xl font-bold mb-2">
                Analytics
              </h2>

              <p>
                Sales Report
              </p>

              <Link href="/seller-center/analytics">
                <Button className="mt-4 w-full">
                  View Analytics
                </Button>
              </Link>

            </div>

            {/* Reviews */}

            <div className="bg-yellow-50 rounded-xl p-6 border">

              <Star className="w-10 h-10 text-yellow-600 mb-3" />

              <h2 className="text-xl font-bold mb-2">
                Reviews
              </h2>

              <p>
                Customer Rating: {dashboard.rating} ★
              </p>

              <Link href="/seller-center/reviews">
                <Button className="mt-4 w-full">
                  View Reviews
                </Button>
              </Link>

            </div>

            {/* My Shop */}

            <div className="bg-gray-50 rounded-xl p-6 border">

              <Store className="w-10 h-10 text-gray-700 mb-3" />

              <h2 className="text-xl font-bold mb-2">
                My Shop
              </h2>

              <p>
                Store Status:{" "}
                {dashboard.business?.active
                  ? "Active"
                  : "Inactive"}
              </p>

              <Link href="/seller-center/my-businesses">
                <Button className="mt-4 w-full">
                  Manage Shop
                </Button>
              </Link>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}