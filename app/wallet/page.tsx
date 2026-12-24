
"use client";

import { useEffect, useState } from "react";
import { usePiAuth } from "@/contexts/pi-auth-context";
import {
  ArrowLeft,
  Wallet,
  TrendingUp,
  Send,
  Plus,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

interface WalletData {
  id: string;
  walletAddress: string;
  piUsername: string | null;
  balance: number;
  verified: boolean;
}

export default function WalletPage() {
  const {
    isAuthenticated,
    authMessage,
    userData,
    walletAddress,
    signInWithPiOAuth,
  } = usePiAuth();
  const [showBalance, setShowBalance] = useState(true);
  const [balance, setBalance] = useState<number | null>(null);
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadWallet = async () => {
      if (!isAuthenticated) {
  setWallet(null);
  setBalance(0);
  setLoading(false);
  return;
}
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/wallet", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load wallet."
          );
        }

        if (data.wallet) {
          setWallet(data.wallet);
          setBalance(Number(data.wallet.balance));
        } else {
          setWallet(null);
          setBalance(0);
        }
      } catch (err) {
        console.error("Wallet loading error:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load wallet information."
        );
      } finally {
        setLoading(false);
      }
    };

    loadWallet();
  }, [isAuthenticated]);

  const piUsername =
    wallet?.piUsername || userData?.username || "Not connected";

  const walletConnected = isAuthenticated && !!userData;

 const displayedAddress =
  wallet?.walletAddress ||
  userData?.walletAddress ||
  walletAddress ||
  "Wallet address unavailable";
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Home</span>
            </Link>

            <h1 className="text-xl font-bold">Pi Wallet</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Balance Card */}
        <Card className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Wallet className="w-6 h-6" />
                <span className="text-lg font-medium">
                  Pi Wallet Balance
                </span>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowBalance(!showBalance)}
                className="text-white hover:bg-white/20"
              >
                {showBalance ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </Button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="text-4xl font-bold">π</span>

                <span className="text-3xl font-bold">
                  {loading
                    ? "Loading..."
                    : error
                      ? "Unavailable"
                      : showBalance
                        ? (balance ?? 0).toFixed(8)
                        : "••••••"}
                </span>
              </div>

              <div className="flex items-center gap-2 text-purple-100">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm">
                  Database wallet balance
                </span>
              </div>

              {error && (
                <p className="text-sm text-yellow-100">
                  {error}
                </p>
              )}

              {!loading && !error && !wallet && (
                <p className="text-sm text-purple-100">
                  No marketplace wallet record found.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            disabled
            className="h-16 bg-white text-gray-900 border hover:bg-gray-50"
          >
            <div className="flex flex-col items-center space-y-1">
              <Send className="w-5 h-5" />
              <span className="text-sm">Send Pi</span>
            </div>
          </Button>

          <Button
            disabled
            className="h-16 bg-white text-gray-900 border hover:bg-gray-50"
          >
            <div className="flex flex-col items-center space-y-1">
              <Plus className="w-5 h-5" />
              <span className="text-sm">Add Pi</span>
            </div>
          </Button>
        </div>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="text-center py-8">
              <Wallet className="w-10 h-10 mx-auto mb-3 text-gray-400" />

              <p className="font-medium">
                Transaction history
              </p>

              <p className="text-sm text-gray-500 mt-1">
                Your actual wallet transactions will appear here
                once connected to the transaction database.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Wallet Information */}
        <Card>
          <CardHeader>
            <CardTitle>Wallet Information</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">
                Pi Account
              </p>

              <p className="font-medium">
                {walletConnected ? `@${piUsername}` : "Not connected"}
              </p>

              <p
                className={`text-sm mt-1 ${
                  walletConnected
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {walletConnected
                  ? "Pi authenticated"
                  : authMessage || "Pi authentication unavailable"}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">
                  Wallet Address
                </p>

                <p className="font-mono text-sm break-all">
                  {displayedAddress}
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">
                  Network
                </p>

                <p className="font-medium">
                  Pi Network
                </p>
              </div>
            </div>

            <Button
              onClick={signInWithPiOAuth}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Wallet className="w-4 h-4 mr-2" />
              Connect Pi Wallet
            </Button>

            {wallet && (
              <div className="p-4 bg-gray-50 rounded-lg flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">
                    Wallet Verification
                  </p>
                  <p className="font-medium">
                    {wallet.verified ? "Verified" : "Not verified"}
                  </p>
                </div>

                <Badge
                  variant={wallet.verified ? "default" : "secondary"}
                >
                  {wallet.verified ? "Verified" : "Pending"}
                </Badge>
              </div>
            )}

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>Note:</strong> This balance represents
                the wallet balance stored in your Tororo PiMall
                database. It is not a live blockchain balance
                retrieved directly from Pi Network.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
