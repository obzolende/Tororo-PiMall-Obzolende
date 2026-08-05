"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";

import {
  ShoppingBag,
  Wallet,
  Heart,
  Bell,
  Settings,
  LogOut,
  User,
  Package,
  Gift,
  Landmark,
  Mail,
  Phone,
  ShieldCheck,
  Calendar,
  BadgeCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface BuyerProfile {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
  updatedAt: string;

  statistics: {
    walletBalance: number;
    totalOrders: number;
    wishlistItems: number;
    notifications: number;
    businesses: number;
    reviews: number;
  };
}

export default function DashboardPage() {
  const [buyer, setBuyer] = useState<BuyerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBuyer() {
      try {
        const response = await fetch("/api/dashboard/buyer");

        if (!response.ok) {
          throw new Error("Unable to load buyer profile.");
        }

        const data = await response.json();

        setBuyer(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadBuyer();
  }, []);

  async function handleLogout() {
    await signOut({
      callbackUrl: "/login",
    });
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-xl font-semibold">
        Loading Buyer Dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-100">

      <header className="border-b bg-white shadow-sm">

        <div className="container mx-auto flex items-center justify-between px-6 py-5">

          <div>

            <h1 className="text-3xl font-bold">
              Buyer Dashboard
            </h1>

            <p className="text-gray-600">
              Tororo PiMall Obzolende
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

      <main className="container mx-auto px-6 py-8">

        <Card className="mb-8 shadow-lg">

          <CardContent className="p-8">

            <h2 className="mb-2 text-3xl font-bold">
              Welcome Back,
              {" "}
              {buyer?.firstName}
              {" "}
              {buyer?.lastName}
              👋
            </h2>

            <p className="mb-6 text-gray-600">
              Live buyer information from your database.
            </p>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

              <div className="flex items-center gap-3">
                <User className="text-blue-600" />

                <div>
                  <p className="font-semibold">
                    Username
                  </p>

                  <p>{buyer?.username}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="text-green-600" />

                <div>
                  <p className="font-semibold">
                    Email
                  </p>

                  <p>{buyer?.email}</p>
                </div>
              </div>
                            <div className="flex items-center gap-3">
                <Phone className="text-purple-600" />

                <div>
                  <p className="font-semibold">
                    Phone
                  </p>

                  <p>{buyer?.phone}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <ShieldCheck className="text-orange-600" />

                <div>
                  <p className="font-semibold">
                    Role
                  </p>

                  <p>{buyer?.role}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <BadgeCheck className="text-emerald-600" />

                <div>
                  <p className="font-semibold">
                    Status
                  </p>

                  <p>{buyer?.status}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="text-red-600" />

                <div>
                  <p className="font-semibold">
                    Member Since
                  </p>

                  <p>
                    {buyer &&
                      new Date(
                        buyer.createdAt
                      ).toLocaleDateString()}
                  </p>
                </div>
              </div>

            </div>

          </CardContent>

        </Card>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          <Card className="hover:shadow-xl transition">
            <CardContent className="p-6 text-center">

              <Wallet className="mx-auto mb-4 h-10 w-10 text-green-600" />

              <h3 className="text-xl font-semibold">
                Pi Wallet
              </h3>

              <p className="mt-2 text-gray-600">
                Wallet integration coming next.
              </p>

              <Link href="/wallet">
                <Button className="mt-5 w-full">
                  Wallet
                </Button>
              </Link>

            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition">
            <CardContent className="p-6 text-center">

              <Package className="mx-auto mb-4 h-10 w-10 text-orange-600" />

              <h3 className="text-xl font-semibold">
                Orders
              </h3>

              <p className="mt-2 text-gray-600">
                View your purchases.
              </p>

              <Link href="/orders">
                <Button className="mt-5 w-full">
                  Orders
                </Button>
              </Link>

            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition">
            <CardContent className="p-6 text-center">

              <Heart className="mx-auto mb-4 h-10 w-10 text-pink-600" />

              <h3 className="text-xl font-semibold">
                Wishlist
              </h3>

              <p className="mt-2 text-gray-600">
                Products you've saved.
              </p>

              <Link href="/wishlist">
                <Button className="mt-5 w-full">
                  Wishlist
                </Button>
              </Link>

            </CardContent>
          </Card>
                    <Card className="hover:shadow-xl transition">
            <CardContent className="p-6 text-center">

              <ShoppingBag className="mx-auto mb-4 h-10 w-10 text-blue-600" />

              <h3 className="text-xl font-semibold">
                Continue Shopping
              </h3>

              <p className="mt-2 text-gray-600">
                Browse products in the marketplace.
              </p>

              <Link href="/shop">
                <Button className="mt-5 w-full">
                  Shop Now
                </Button>
              </Link>

            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition">
            <CardContent className="p-6 text-center">

              <Gift className="mx-auto mb-4 h-10 w-10 text-red-600" />

              <h3 className="text-xl font-semibold">
                Gift Pi
              </h3>

              <p className="mt-2 text-gray-600">
                Send Pi to friends and family.
              </p>

              <Link href="/gift-pi">
                <Button className="mt-5 w-full">
                  Gift Pi
                </Button>
              </Link>

            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition">
            <CardContent className="p-6 text-center">

              <Landmark className="mx-auto mb-4 h-10 w-10 text-emerald-600" />

              <h3 className="text-xl font-semibold">
                Pi SACCO
              </h3>

              <p className="mt-2 text-gray-600">
                Savings and cooperative services.
              </p>

              <Link href="/pi-sacco">
                <Button className="mt-5 w-full">
                  Open SACCO
                </Button>
              </Link>

            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition">
            <CardContent className="p-6 text-center">

              <Bell className="mx-auto mb-4 h-10 w-10 text-yellow-500" />

              <h3 className="text-xl font-semibold">
                Notifications
              </h3>

              <p className="mt-2 text-gray-600">
                View your latest updates.
              </p>

              <Link href="/notifications">
                <Button className="mt-5 w-full">
                  Notifications
                </Button>
              </Link>

            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition">
            <CardContent className="p-6 text-center">

              <Settings className="mx-auto mb-4 h-10 w-10 text-gray-600" />

              <h3 className="text-xl font-semibold">
                Settings
              </h3>

              <p className="mt-2 text-gray-600">
                Manage your account.
              </p>

              <Link href="/settings">
                <Button className="mt-5 w-full">
                  Settings
                </Button>
              </Link>

            </CardContent>
          </Card>

        </div>
        <div className="mt-10">

  <h2 className="mb-6 text-2xl font-bold">
    Live Marketplace Statistics
  </h2>

  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

    <Card>
      <CardContent className="p-6 text-center">
        <Wallet className="mx-auto mb-3 h-10 w-10 text-green-600" />
        <h3 className="font-semibold">Pi Wallet</h3>
        <p className="mt-2 text-2xl font-bold">
          {buyer?.statistics.walletBalance} Pi
        </p>
      </CardContent>
    </Card>

    <Card>
      <CardContent className="p-6 text-center">
        <Package className="mx-auto mb-3 h-10 w-10 text-blue-600" />
        <h3 className="font-semibold">Orders</h3>
        <p className="mt-2 text-2xl font-bold">
          {buyer?.statistics.totalOrders}
        </p>
      </CardContent>
    </Card>

    <Card>
      <CardContent className="p-6 text-center">
        <Heart className="mx-auto mb-3 h-10 w-10 text-pink-600" />
        <h3 className="font-semibold">Wishlist</h3>
        <p className="mt-2 text-2xl font-bold">
          {buyer?.statistics.wishlistItems}
        </p>
      </CardContent>
    </Card>

    <Card>
      <CardContent className="p-6 text-center">
        <Bell className="mx-auto mb-3 h-10 w-10 text-yellow-500" />
        <h3 className="font-semibold">Notifications</h3>
        <p className="mt-2 text-2xl font-bold">
          {buyer?.statistics.notifications}
        </p>
      </CardContent>
    </Card>

    <Card>
      <CardContent className="p-6 text-center">
        <Landmark className="mx-auto mb-3 h-10 w-10 text-emerald-600" />
        <h3 className="font-semibold">Businesses</h3>
        <p className="mt-2 text-2xl font-bold">
          {buyer?.statistics.businesses}
        </p>
      </CardContent>
    </Card>

    <Card>
      <CardContent className="p-6 text-center">
        <BadgeCheck className="mx-auto mb-3 h-10 w-10 text-purple-600" />
        <h3 className="font-semibold">Reviews</h3>
        <p className="mt-2 text-2xl font-bold">
          {buyer?.statistics.reviews}
        </p>
      </CardContent>
    </Card>

  </div>

</div>

        <Card className="mt-10">
          <CardContent className="p-6">

            <h2 className="mb-4 text-2xl font-bold">
              Buyer Overview
            </h2>

            <p className="text-gray-600">
              Welcome to your live Buyer Dashboard. This information is loaded
              directly from your database. In the next version, this page will
              display your Pi Wallet balance, orders, wishlist statistics,
              notifications, businesses, reviews, Pi SACCO membership,
              escrow information, and marketplace activity.
            </p>

          </CardContent>
        </Card>

      </main>

    </div>
  );
}
