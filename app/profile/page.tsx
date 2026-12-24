
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  ArrowLeft,
  User,
  Settings,
  Heart,
  Package,
  LogOut,
  Edit,
  Wallet,
  ShieldCheck,
  Lock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface ProfileData {
  name: string;
  email: string;
  role: string;
  phone: string;
}

interface ProfileStatistics {
  totalOrders: number;
  totalSpentPi: number;
  wishlistItems: number;
}

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [profile, setProfile] = useState<ProfileData>({
    name: "",
    email: "",
    role: "BUYER",
    phone: "",
  });

  const [statistics, setStatistics] = useState<ProfileStatistics>({
    totalOrders: 0,
    totalSpentPi: 0,
    wishlistItems: 0,
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const sessionResponse = await fetch("/api/auth/session", {
          cache: "no-store",
        });

        if (sessionResponse.ok) {
          const sessionData = await sessionResponse.json();

          if (sessionData?.user) {
            setProfile({
              name: sessionData.user.name ?? "",
              email: sessionData.user.email ?? "",
              role: sessionData.user.role ?? "BUYER",
              phone: sessionData.user.phone ?? "",
            });
          }
        }

        const statsResponse = await fetch("/api/dashboard/buyer", {
          cache: "no-store",
        });

        if (statsResponse.ok) {
          const statsData = await statsResponse.json();

          setStatistics({
            totalOrders: statsData.statistics?.totalOrders ?? 0,
            totalSpentPi: Number(
              statsData.statistics?.totalSpentPi ?? 0
            ),
            wishlistItems: statsData.statistics?.wishlistItems ?? 0,
          });
        }
      } catch (error) {
        console.error("Error loading profile:", error);
        setMessage("Unable to load profile information.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleSaveProfile = async () => {
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to update profile.");
        return;
      }

      setProfile((previous) => ({
        ...previous,
        name: data.name ?? previous.name,
        phone: data.phone ?? previous.phone,
      }));

      setMessage("Profile updated successfully.");
      setIsEditing(false);
    } catch (error) {
      console.error("Profile update error:", error);
      setMessage("An error occurred while updating your profile.");
    } finally {
      setSaving(false);
    }
  };

  const getInitials = () => {
    return (
      profile.name
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "U"
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <Link href="/">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>

          <Badge variant="outline">
            {profile.role}
          </Badge>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold">My Profile</h1>
          <p className="text-muted-foreground mt-2">
            Manage your account and marketplace activities.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Personal Information
                </CardTitle>

                {!isEditing && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setMessage("");
                      setIsEditing(true);
                    }}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                )}
              </CardHeader>

              <CardContent>
                <div className="flex items-center gap-4 mb-6">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src="" alt={profile.name} />
                    <AvatarFallback className="text-xl">
                      {getInitials()}
                    </AvatarFallback>
                  </Avatar>

                  <div>
                    <h2 className="text-xl font-semibold">
                      {profile.name || "Marketplace User"}
                    </h2>
                    <p className="text-muted-foreground">
                      {profile.email}
                    </p>
                    <Badge className="mt-2">
                      {profile.role}
                    </Badge>
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={profile.name}
                        onChange={(event) =>
                          setProfile({
                            ...profile,
                            name: event.target.value,
                          })
                        }
                        className="w-full rounded-md border bg-background px-3 py-2"
                        placeholder="Enter your full name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={profile.email}
                        disabled
                        className="w-full rounded-md border bg-gray-100 dark:bg-gray-800 px-3 py-2"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Email changes require verification.
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={profile.phone}
                        onChange={(event) =>
                          setProfile({
                            ...profile,
                            phone: event.target.value,
                          })
                        }
                        className="w-full rounded-md border bg-background px-3 py-2"
                        placeholder="Enter your phone number"
                      />
                    </div>

                    <div className="flex gap-3">
                      <Button
                        onClick={handleSaveProfile}
                        disabled={saving}
                      >
                        {saving ? "Saving..." : "Save Changes"}
                      </Button>

                      <Button
                        variant="outline"
                        onClick={() => setIsEditing(false)}
                        disabled={saving}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Full Name
                      </p>
                      <p className="font-medium">
                        {profile.name || "Not provided"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">
                        Email Address
                      </p>
                      <p className="font-medium break-all">
                        {profile.email || "Not provided"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">
                        Phone Number
                      </p>
                      <p className="font-medium">
                        {profile.phone || "Not provided"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">
                        Account Role
                      </p>
                      <p className="font-medium">
                        {profile.role}
                      </p>
                    </div>
                  </div>
                )}

                {message && (
                  <p className="text-sm mt-4 text-muted-foreground">
                    {message}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>

              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="text-center">
                    <Package className="h-7 w-7 mx-auto mb-2 text-blue-600" />
                    <p className="text-2xl font-bold">
                      {statistics.totalOrders}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Orders Placed
                    </p>
                  </div>

                  <div className="text-center">
                    <Wallet className="h-7 w-7 mx-auto mb-2 text-green-600" />
                    <p className="text-2xl font-bold">
                      π{" "}
                      {statistics.totalSpentPi.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Total Spent
                    </p>
                  </div>

                  <div className="text-center">
                    <Heart className="h-7 w-7 mx-auto mb-2 text-red-500" />
                    <p className="text-2xl font-bold">
                      {statistics.wishlistItems}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Wishlist Items
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>My Marketplace Activity</CardTitle>
              </CardHeader>

              <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Link href="/orders">
                  <Button variant="outline" className="w-full gap-2">
                    <Package className="h-4 w-4" />
                    My Orders
                  </Button>
                </Link>

                <Link href="/wishlist">
                  <Button variant="outline" className="w-full gap-2">
                    <Heart className="h-4 w-4" />
                    My Wishlist
                  </Button>
                </Link>

                <Link href="/wallet">
                  <Button variant="outline" className="w-full gap-2">
                    <Wallet className="h-4 w-4" />
                    My Wallet
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">
                <Link href="/profile/settings">
                  <Button
                    variant="outline"
                    className="w-full justify-start gap-2"
                  >
                    <Settings className="h-4 w-4" />
                    Account Settings
                  </Button>
                </Link>

                <Link href="/profile/settings/privacy">
                  <Button
                    variant="outline"
                    className="w-full justify-start gap-2"
                  >
                    <Lock className="h-4 w-4" />
                    Privacy Settings
                  </Button>
                </Link>

                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() =>
                    signOut({ callbackUrl: "/" })
                  }
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5" />
                  Account Security
                </CardTitle>
              </CardHeader>

              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Keep your account information accurate and
                  protect your login details. Never share your
                  passwords or private account credentials.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center">
                <h3 className="font-semibold">
                  ObzolendePi
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Tororo PiMall Obzolende
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Powered by Obzolende Digital Technology
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
