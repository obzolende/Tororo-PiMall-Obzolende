
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  RefreshCw,
  ShieldAlert,
  Wallet,
  Package,
  Store,
  AlertTriangle,
  CheckCircle,
  Clock,
} from "lucide-react";

type ReconciliationCase = {
  paymentId: string;
  transactionId: string | null;
  amountPi: string;
  status: string;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;

  buyer: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
  };

  order: {
    id: string;
    orderNumber: string;
    status: string;
    totalPi: string;
    subtotalPi: string;
    shippingPi: string;
    createdAt: string;
    items: {
  id: string;
  quantity: number;
  unitPrice: string;
  unitPiPrice: string | null;
  product: {
        id: string;
        name: string;
      };
    }[];
  };

  escrowRecords: {
    id: string;
    businessId: string | null;
    sellerId: string;
    amountPi: string;
    status: string;
    paymentRecordId: string | null;
    transactionId: string | null;
  }[];

  sellerTransactions: {
    id: string;
    businessId: string;
    grossAmountPi: string;
    commissionAmountPi: string;
    netAmountPi: string;
    commissionRate: string;
    status: string;
  }[];

  checks: {
    hasTransactionId: boolean;
    hasEscrowRecords: boolean;
    hasSellerTransactions: boolean;
    orderStillPending: boolean;
  };
};

export default function ReconciliationPage() {
  const [cases, setCases] = useState<ReconciliationCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const fetchCases = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/reconciliation", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to load reconciliation records."
        );
      }

      setCases(data.reconciliationCases || []);
      setLastUpdated(new Date().toLocaleString());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCases();
  }, [fetchCases]);

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <Link href="/admin">
          <span className="inline-flex items-center gap-2 mb-6 text-slate-700 hover:text-blue-700">
            <ArrowLeft className="w-4 h-4" />
            Back to Admin Dashboard
          </span>
        </Link>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <ShieldAlert className="w-9 h-9 text-red-600" />
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                  Pi Payment Reconciliation
                </h1>
              </div>

              <p className="text-slate-600">
                Investigate Pi-confirmed payments requiring marketplace recovery.
              </p>
            </div>

            <button
              onClick={fetchCases}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-3 rounded-lg"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh Records
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border p-5">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-red-600" />
              <div>
                <p className="text-sm text-slate-500">
                  Outstanding Cases
                </p>
                <p className="text-2xl font-bold">
                  {loading ? "..." : cases.length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border p-5">
            <div className="flex items-center gap-3">
              <Wallet className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-sm text-slate-500">
                  Total Pi Involved
                </p>
                <p className="text-2xl font-bold">
                  {loading
                    ? "..."
                    : cases
                        .reduce(
                          (total, item) =>
                            total + Number(item.amountPi || 0),
                          0
                        )
                        .toFixed(8)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border p-5">
            <div className="flex items-center gap-3">
              <Clock className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-sm text-slate-500">
                  Last Refreshed
                </p>
                <p className="text-sm font-semibold">
                  {lastUpdated || "Not yet loaded"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5 mb-6">
            <p className="font-semibold">Unable to load records</p>
            <p className="text-sm mt-1">{error}</p>
            <button
              onClick={fetchCases}
              className="mt-3 underline font-semibold"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl p-12 text-center shadow">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-3" />
            <p className="text-slate-600">
              Loading reconciliation records...
            </p>
          </div>
        ) : !error && cases.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow">
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-800">
              No Outstanding Cases
            </h2>
            <p className="text-slate-600 mt-2">
              There are currently no payments requiring reconciliation.
            </p>
          </div>
        ) : !error ? (
          <div className="space-y-6">
            {cases.map((item) => (
              <div
                key={item.paymentId}
                className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden"
              >
                <div className="bg-red-50 border-b border-red-100 p-5">
                  <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Order {item.order.orderNumber}
                      </h2>
                      <p className="text-sm text-slate-600">
                        Pi Payment: {item.paymentId}
                      </p>
                    </div>

                    <span className="inline-flex items-center rounded-full bg-red-100 text-red-800 px-4 py-2 text-xs font-bold">
                      {item.status}
                    </span>
                  </div>
                </div>

                <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-bold flex items-center gap-2 mb-3">
                      <Wallet className="w-5 h-5 text-purple-600" />
                      Payment Details
                    </h3>

                    <div className="space-y-2 text-sm">
                      <p>
                        <strong>Amount:</strong> {item.amountPi} Pi
                      </p>
                      <p className="break-all">
                        <strong>Transaction ID:</strong>{" "}
                        {item.transactionId || "Missing"}
                      </p>
                      <p>
                        <strong>Verified:</strong>{" "}
                        {item.verifiedAt
                          ? new Date(item.verifiedAt).toLocaleString()
                          : "Not recorded"}
                      </p>
                      <p>
                        <strong>Payment Updated:</strong>{" "}
                        {new Date(item.updatedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold flex items-center gap-2 mb-3">
                      <Package className="w-5 h-5 text-blue-600" />
                      Order Details
                    </h3>

                    <div className="space-y-2 text-sm">
                      <p>
                        <strong>Order Status:</strong> {item.order.status}
                      </p>
                      <p>
                        <strong>Total:</strong> {item.order.totalPi} Pi
                      </p>
                      <p>
                        <strong>Subtotal:</strong> {item.order.subtotalPi} Pi
                      </p>
                      <p>
                        <strong>Shipping:</strong> {item.order.shippingPi} Pi
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold flex items-center gap-2 mb-3">
                      <Store className="w-5 h-5 text-orange-600" />
                      Buyer Information
                    </h3>

                    <div className="space-y-2 text-sm">
                      <p>
                        <strong>Name:</strong>{" "}
                        {item.buyer.firstName} {item.buyer.lastName}
                      </p>
                      <p>
                        <strong>Username:</strong> {item.buyer.username}
                      </p>
                      <p>
                        <strong>Email:</strong> {item.buyer.email}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold mb-3">
                      Marketplace Processing Checks
                    </h3>

                    <div className="space-y-3 text-sm">
                      <CheckRow
                        label="Pi transaction ID recorded"
                        passed={item.checks.hasTransactionId}
                      />
                      <CheckRow
                        label="Escrow records exist"
                        passed={item.checks.hasEscrowRecords}
                      />
                      <CheckRow
                        label="Seller transactions exist"
                        passed={item.checks.hasSellerTransactions}
                      />
                      <CheckRow
                        label="Order still pending"
                        passed={item.checks.orderStillPending}
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t p-5">
                  <h3 className="font-bold mb-3">
                    Ordered Products
                  </h3>

                  {item.order.items.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No order items found.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {item.order.items.map((product) => (
                        <div
                          key={product.id}
                          className="flex flex-col sm:flex-row sm:justify-between gap-1 bg-slate-50 rounded-lg p-3 text-sm"
                        >
                          <span>
                            {product.product.name} × {product.quantity}
                          </span>
                          <span className="font-semibold">
  {product.unitPiPrice
    ? `${product.unitPiPrice} Pi each`
    : `${product.unitPrice} UGX each`}
</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-bold mb-3">
                      Escrow Records ({item.escrowRecords.length})
                    </h3>

                    {item.escrowRecords.length === 0 ? (
                      <p className="text-sm text-orange-600">
                        No escrow records found.
                      </p>
                    ) : (
                      item.escrowRecords.map((escrow) => (
                        <div
                          key={escrow.id}
                          className="bg-slate-50 rounded-lg p-3 mb-2 text-sm"
                        >
                          <p>Amount: {escrow.amountPi} Pi</p>
                          <p>Status: {escrow.status}</p>
                          <p>Seller ID: {escrow.sellerId}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold mb-3">
                      Seller Transactions ({item.sellerTransactions.length})
                    </h3>

                    {item.sellerTransactions.length === 0 ? (
                      <p className="text-sm text-orange-600">
                        No seller transactions found.
                      </p>
                    ) : (
                      item.sellerTransactions.map((transaction) => (
                        <div
                          key={transaction.id}
                          className="bg-slate-50 rounded-lg p-3 mb-2 text-sm"
                        >
                          <p>Gross: {transaction.grossAmountPi} Pi</p>
                          <p>
                            Commission: {transaction.commissionAmountPi} Pi
                          </p>
                          <p>Net: {transaction.netAmountPi} Pi</p>
                          <p>Settlement: {transaction.status}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="bg-yellow-50 border-t border-yellow-200 p-4 text-sm text-yellow-900">
                  <strong>Administrator review required:</strong>{" "}
                  This record is read-only. No payment completion, escrow
                  release, refund or seller settlement has been performed.
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function CheckRow({
  label,
  passed,
}: {
  label: string;
  passed: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      {passed ? (
        <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
      ) : (
        <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />
      )}

      <span>{label}</span>
    </div>
  );
}
