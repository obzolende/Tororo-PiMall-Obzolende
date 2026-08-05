"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";

import {
  Package,
  ShoppingBag,
  Wallet,
  BarChart3,
  Star,
  Store,
  PlusCircle,
  LogOut,
} from "lucide-react";

import { Button } from "@/components/ui/button";
interface SellerStatistics {
  businesses: number;
  products: number;
  orders: number;
  walletBalance: number;
  reviews: number;
  notifications: number;
}
export default function SellerDashboardPage() {
  const [statistics, setStatistics] =
  useState<SellerStatistics | null>(null);
  useEffect(() => {
  async function loadStatistics() {
    try {
      const response = await fetch("/api/seller-dashboard/statistics");

      if (!response.ok) {
        throw new Error("Failed to load statistics");
      }

      const data = await response.json();
      setStatistics(data);

    } catch (error) {
      console.error("Statistics error:", error);
    }
  }

  loadStatistics();
}, []);
  async function handleLogout() {
    await signOut({
      callbackUrl: "/login",
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-100">

      <header className="bg-white border-b shadow-sm">
        <div className="container mx-auto flex items-center justify-between px-6 py-5">

          <div>
            <h1 className="text-3xl font-bold">
              Seller Dashboard
            </h1>

            <p className="text-gray-600">
              Welcome to Tororo PiMall Obzolende
            </p>
          </div>

          <Button
            variant="destructive"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>

        </div>
      </header>

      <div className="container mx-auto px-6 py-10">

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  <div className="bg-blue-50 rounded-xl p-6 border">
            <Package className="w-10 h-10 text-blue-600 mb-3" />
            <h2 className="text-xl font-bold mb-2">Products</h2>
            <p>
  Total Products: {statistics?.products ?? 0}
</p>

            <Link href="/seller-center/products">
              <Button className="mt-4 w-full">
                View Products
              </Button>
            </Link>
          </div>

          <div className="bg-green-50 rounded-xl p-6 border">
            <ShoppingBag className="w-10 h-10 text-green-600 mb-3" />
            <h2 className="text-xl font-bold mb-2">Orders</h2>
           <p>
  Total Orders: {statistics?.orders ?? 0}
</p>

            <Link href="/seller-center/orders">
              <Button className="mt-4 w-full">
                View Orders
              </Button>
            </Link>
          </div>

          <div className="bg-orange-50 rounded-xl p-6 border">
            <Wallet className="w-10 h-10 text-orange-600 mb-3" />
            <h2 className="text-xl font-bold mb-2">Earnings</h2>
            <p>
  Pi Balance: {statistics?.walletBalance ?? 0} Pi
</p>

            <Link href="/seller-center/earnings">
              <Button className="mt-4 w-full">
                View Earnings
              </Button>
            </Link>
          </div>

          <div className="bg-indigo-50 rounded-xl p-6 border">
            <PlusCircle className="w-10 h-10 text-indigo-600 mb-3" />
            <h2 className="text-xl font-bold mb-2">Register Business</h2>
            <p>Add another business.</p>

            <Link href="/business-directory/register">
              <Button className="mt-4 w-full">
                Register
              </Button>
            </Link>
          </div>
                    <div className="bg-purple-50 rounded-xl p-6 border">
            <BarChart3 className="w-10 h-10 text-purple-600 mb-3" />
            <h2 className="text-xl font-bold mb-2">Analytics</h2>
            <p>Sales reports and business insights.</p>

            <Link href="/seller-center/analytics">
              <Button className="mt-4 w-full">
                View Analytics
              </Button>
            </Link>
          </div>

          <div className="bg-yellow-50 rounded-xl p-6 border">
            <Star className="w-10 h-10 text-yellow-600 mb-3" />
            <h2 className="text-xl font-bold mb-2">Reviews</h2>
            <p>Customer ratings and feedback.</p>

            <Link href="/seller-center/reviews">
              <Button className="mt-4 w-full">
                View Reviews
              </Button>
            </Link>
          </div>

          <div className="bg-gray-50 rounded-xl p-6 border">
            <Store className="w-10 h-10 text-gray-700 mb-3" />
            <h2 className="text-xl font-bold mb-2">My Businesses</h2>
            <p>
  Businesses: {statistics?.businesses ?? 0}
</p>

            <Link href="/seller-center/my-businesses">
              <Button className="mt-4 w-full">
                Manage Businesses
              </Button>
            </Link>
          </div>

        </div>

      </div>

    </div>
  );
}