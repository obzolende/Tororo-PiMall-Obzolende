export interface PiPaymentRequest {
  amount: number;
  memo: string;
  metadata?: Record<string, any>;
}

export interface PiPaymentResult {
  success: boolean;
  paymentId?: string;
  txid?: string;
  message?: string;
}

declare global {
  interface Window {
    Pi?: any;
  }
}

export async function initializePi() {
  if (typeof window === "undefined") {
    return false;
  }

  if (!window.Pi) {
    console.warn("Pi SDK not available.");
    return false;
  }

  try {
    window.Pi.init({
      version: "2.0",
      sandbox: true,
    });

    return true;
  } catch (error) {
    console.error("Pi initialization failed:", error);
    return false;
  }
}

export async function createPiPayment(
  payment: PiPaymentRequest
): Promise<PiPaymentResult> {
  if (!window.Pi) {
    return {
      success: false,
      message: "Pi SDK not loaded.",
    };
  }

  try {
    const result = await window.Pi.createPayment({
      amount: payment.amount,
      memo: payment.memo,
      metadata: payment.metadata ?? {},
    });

    return {
      success: true,
      paymentId: result.identifier,
      txid: result.transaction?.txid,
    };
  } catch (error: any) {
    console.error(error);

    return {
      success: false,
      message: error?.message ?? "Pi payment failed.",
    };
  }
}

export async function completePiPayment(
  paymentId: string,
  txid: string
) {
  return fetch("/api/pi/callback", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      paymentId,
      txid,
      status: "COMPLETED",
    }),
  });
}

export async function cancelPiPayment(
  paymentId: string
) {
  return fetch("/api/pi/callback", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      paymentId,
      status: "CANCELLED",
    }),
  });
}