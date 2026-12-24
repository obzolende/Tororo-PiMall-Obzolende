"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";

import { Button } from "@/components/ui/button";
import { usePiAuth } from "@/contexts/pi-auth-context";

interface PiPaymentButtonProps {
  orderId: string;
  amount: number;
  memo: string;
  onSuccess?: () => void;
}

export default function PiPaymentButton({
  orderId,
  amount,
  memo,
  onSuccess,
}: PiPaymentButtonProps) {
  const [loading, setLoading] = useState(false);

  const { isAuthenticated } = usePiAuth();

  async function handlePayment() {
    if (loading) return;

    if (!isAuthenticated) {
      alert("Please login with Pi Network first.");
      return;
    }

    if (
      typeof window === "undefined" ||
      typeof window.Pi === "undefined"
    ) {
      alert(
        "Pi Network payment is not available here. Please open Tororo PiMall Obzolende in the Pi Browser or your Pi App environment."
      );
      return;
    }

    setLoading(true);

    try {
      await window.Pi.init({
        version: "2.0",
        sandbox: true,
      });

      window.Pi.createPayment(
        {
          amount,
          memo,
          metadata: {
            orderId,
            platform: "Tororo PiMall Obzolende",
          },
        },
        {
          onReadyForServerApproval: async (
            paymentId: string
          ) => {
            try {
              const response = await fetch(
                "/api/pi/payments/approve",
                {
                  method: "POST",
credentials: "include",
headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    paymentId,
                  }),
                }
              );

              if (!response.ok) {
  const errorData = await response.json().catch(() => null);

  console.error("Pi approval API response:", {
    status: response.status,
    data: errorData,
  });

  throw new Error(
    errorData?.message ||
    `Pi payment approval failed. HTTP ${response.status}`
  );
}
            } catch (error) {
              console.error(
                "Payment approval error:",
                error
              );

              alert(
                error instanceof Error
                  ? error.message
                  : "Payment approval failed."
              );

              setLoading(false);
            }
          },

          onReadyForServerCompletion: async (
            paymentId: string,
            txid: string
          ) => {
            try {
              const response = await fetch(
                "/api/pi/payments/complete",
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    paymentId,
                    txid,
                    orderId,
                  }),
                }
              );

              const data = await response.json();

              if (!response.ok) {
                throw new Error(
                  data?.message ||
                    "Pi payment completion failed."
                );
              }

              alert(
                "Payment confirmed successfully."
              );

              onSuccess?.();
            } catch (error) {
              console.error(
                "Payment completion error:",
                error
              );

              alert(
                error instanceof Error
                  ? error.message
                  : "Payment completion failed."
              );
            } finally {
              setLoading(false);
            }
          },

          onCancel: async (paymentId: string) => {
            console.log(
              "Pi payment cancelled:",
              paymentId
            );

            setLoading(false);

            alert(
              "Payment cancelled. Your order remains pending."
            );
          },

          onError: async (
            error: Error,
            payment?: any
          ) => {
            console.error(
              "Pi payment error:",
              error,
              payment
            );

            setLoading(false);

            alert(
              error?.message ||
                "Pi payment failed. Please try again."
            );
          },
        }
      );
    } catch (error) {
      console.error("Payment initialization error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to start Pi payment."
      );

      setLoading(false);
    }
  }

  return (
    <Button
      onClick={handlePayment}
      disabled={loading}
      className="w-full"
    >
      <CreditCard className="w-4 h-4 mr-2" />

      {loading
        ? "Processing Pi Payment..."
        : "Pay with Pi"}
    </Button>
  );
}