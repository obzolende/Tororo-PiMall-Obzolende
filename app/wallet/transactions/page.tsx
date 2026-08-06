"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowDownCircle,
  ArrowUpCircle,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";

export default function WalletTransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, []);

  async function loadTransactions() {
    try {
      const response = await fetch("/api/escrow");
      const data = await response.json();

      setTransactions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <div className="container mx-auto max-w-5xl px-4 py-8">

        <div className="flex justify-between items-center mb-8">

          <div>

            <h1 className="text-4xl font-bold">
              Wallet Transactions
            </h1>

            <p className="text-gray-600 mt-2">
              Pi wallet history and escrow activity.
            </p>

          </div>

          <Link href="/wallet">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>

        </div>

        <Card>

          <CardHeader>

            <CardTitle className="flex items-center gap-2">
              <Wallet className="w-6 h-6" />
              Transactions
            </CardTitle>

          </CardHeader>

          <CardContent>

            {loading ? (

              <p className="text-center py-8">
                Loading transactions...
              </p>

            ) : transactions.length === 0 ? (

              <p className="text-center py-8 text-gray-500">
                No wallet transactions found.
              </p>

            ) : (

              <div className="space-y-4">

                {transactions.map((escrow: any) => (

                  <div
                    key={escrow.id}
                    className="border rounded-lg p-4 flex justify-between items-center"
                  >

                    <div>

                      <p className="font-semibold">
                        {escrow.order?.orderNumber}
                      </p>

                      <p className="text-sm text-gray-500">
                        {new Date(
                          escrow.createdAt
                        ).toLocaleString()}
                      </p>

                      <p className="mt-2">
                        Status:
                        <span className="ml-2 font-semibold text-blue-600">
                          {escrow.status}
                        </span>
                      </p>

                    </div>

                    <div className="text-right">

                      {escrow.status === "RELEASED" ? (

                        <ArrowUpCircle className="w-8 h-8 text-green-600 ml-auto mb-2" />

                      ) : (

                        <ArrowDownCircle className="w-8 h-8 text-purple-600 ml-auto mb-2" />

                      )}

                      <p className="font-bold text-xl text-purple-600">
                        π{Number(escrow.amountPi).toFixed(2)}
                      </p>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </CardContent>

        </Card>

      </div>

    </div>
  );
}