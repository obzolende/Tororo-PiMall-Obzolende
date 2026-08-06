"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";

import {
  initializePi,
  createPiPayment,
  completePiPayment,
} from "@/lib/pi";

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

  async function handlePayment() {
    setLoading(true);

    try {
      const initialized = await initializePi();

      if (!initialized) {
        alert("Pi SDK is not available.");
        return;
      }

      const payment = await createPiPayment({
        amount,
        memo,
        metadata: {
          orderId,
        },
      });

      if (!payment.success || !payment.paymentId) {
        alert(payment.message ?? "Payment failed.");
        return;
      }

      await completePiPayment(
        payment.paymentId,
        payment.txid ?? ""
      );

      alert("Payment completed successfully.");

      onSuccess?.();

    } catch (error) {
      console.error(error);
      alert("Unable to complete payment.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      onClick={handlePayment}
      disabled={loading}
      className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
    >
      <CreditCard className="w-4 h-4 mr-2" />

      {loading
        ? "Processing Pi Payment..."
        : "Pay with Pi"}
    </Button>
  );
}