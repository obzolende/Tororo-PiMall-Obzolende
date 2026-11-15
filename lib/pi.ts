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

export async function initializePi(): Promise<boolean> {
  if (typeof window === "undefined") {
    return false;
  }

  if (!window.Pi) {
    console.warn("Pi SDK not available.");
    return false;
  }

  try {
    await window.Pi.init({
      version: "2.0",
      sandbox: false,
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
  if (typeof window === "undefined") {
    return {
      success: false,
      message: "Pi SDK is only available in the browser.",
    };
  }

  if (!window.Pi) {
    return {
      success: false,
      message: "Pi SDK not loaded.",
    };
  }

  try {
    await window.Pi.init({
      version: "2.0",
      sandbox: false,
    });
  } catch (error) {
    console.error("Pi SDK initialization failed:", error);
    return {
      success: false,
      message: "Pi SDK initialization failed.",
    };
  }

  try {
    const result = await window.Pi.createPayment(
      {
        amount: payment.amount,
        memo: payment.memo,
        metadata: payment.metadata ?? {},
      },
      {
        onReadyForServerApproval: (paymentId) => {
          console.log(
            "Pi payment ready for server approval:",
            paymentId
          );
        },

        onReadyForServerCompletion: (
          paymentId,
          txid
        ) => {
          console.log(
            "Pi payment ready for server completion:",
            paymentId,
            txid
          );
        },

        onCancel: (paymentId) => {
          console.log(
            "Pi payment cancelled:",
            paymentId
          );
        },

        onError: (error) => {
          console.error(
            "Pi payment error:",
            error
          );
        },
      }
    );

    return {
      success: true,
      paymentId: result.identifier,
      txid: result.transaction?.txid,
    };
  } catch (error: any) {
    console.error("Pi payment failed:", error);

    return {
      success: false,
      message:
        error?.message ?? "Pi payment failed.",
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