"use client";

import {
  ArrowLeft,
  CreditCard,
  Shield,
  CheckCircle,
} from "lucide-react";

import { useEffect, useState } from "react";

import Link from "next/link";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

import { usePiAuth } from "@/contexts/pi-auth-context";

export default function CheckoutPage() {
  const [loading, setLoading] =
    useState(false);

  const [cart, setCart] =
    useState<any>(null);

  const {
    isAuthenticated,
    authMessage,
    hasError,
    error: piAuthError,
  } = usePiAuth();

  /* =====================================================
     LOAD CART
  ===================================================== */

  useEffect(() => {
    loadCart();
  }, []);

  async function loadCart() {
    try {
      const response = await fetch(
        "/api/cart",
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Unable to load cart."
        );
      }

      console.log(
        "Checkout Cart:",
        data
      );

      setCart(data);
    } catch (error) {
      console.error(
        "Cart loading error:",
        error
      );
    }
  }

  /* =====================================================
     CART CALCULATIONS
  ===================================================== */

  const cartItems =
    cart?.items || [];

  const subtotal = cartItems.reduce(
    (
      sum: number,
      item: any
    ) =>
      sum +
      Number(
        item.product.piPrice ??
          item.product.price
      ) *
        item.quantity,
    0
  );

  const shipping =
    cartItems.length > 0
      ? 5
      : 0;

  const total =
    subtotal + shipping;

  /* =====================================================
     CREATE PENDING ORDER
  ===================================================== */

  async function createPendingOrder() {
    const response =
      await fetch(
        "/api/checkout",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          credentials: "include",
        }
      );

    const data =
      await response.json();

    if (!response.ok) {
      throw new Error(
        data?.message ||
          "Unable to create order."
      );
    }

    if (!data.orderId) {
      throw new Error(
        "The server did not return an order ID."
      );
    }

    if (
      data.totalPi ===
        undefined ||
      data.totalPi === null
    ) {
      throw new Error(
        "The server did not return the Pi payment amount."
      );
    }

    return data;
  }

  /* =====================================================
     APPROVE PAYMENT ON OUR SERVER
  ===================================================== */

  async function approvePiPayment(
    paymentId: string
  ) {
    console.log(
      "Pi payment ready for approval:",
      paymentId
    );

    const response =
      await fetch(
        "/api/pi/payments/approve",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            paymentId,
          }),
        }
      );

    const data =
      await response
        .json()
        .catch(() => null);

    if (!response.ok) {
      console.error(
        "Pi approval error:",
        data
      );

      throw new Error(
        data?.message ||
          "Pi payment approval failed."
      );
    }

    if (data?.success === false) {
      throw new Error(
        data?.message ||
          "Pi payment approval failed."
      );
    }

    console.log(
      "✅ Pi payment approved:",
      data
    );

    return data;
  }
    /* =====================================================
     COMPLETE PAYMENT ON OUR SERVER
  ===================================================== */

  async function completePiPayment(
    paymentId: string,
    txid: string,
    orderId: string
  ) {
    console.log(
      "Pi payment ready for completion:",
      {
        paymentId,
        txid,
        orderId,
      }
    );

    const response =
      await fetch(
        "/api/pi/payments/complete",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            paymentId,
            txid,
            orderId,
          }),
        }
      );

    const data =
      await response
        .json()
        .catch(() => null);

    if (!response.ok) {
      console.error(
        "Pi completion error:",
        data
      );

      throw new Error(
        data?.message ||
          "Pi payment completion failed."
      );
    }

    if (data?.success !== true) {
      throw new Error(
        data?.message ||
          "Pi payment could not be verified."
      );
    }

    console.log(
      "✅ Pi payment completed:",
      data
    );

    return data;
  }

  /* =====================================================
     REAL PI PAYMENT
  ===================================================== */

  async function handleCheckout() {
    if (loading) {
      return;
    }

    if (cartItems.length === 0) {
      alert(
        "Your cart is empty."
      );
      return;
    }

    /*
     * Pi authentication must be completed
     * before a payment can be created.
     */
    if (!isAuthenticated) {
      alert(
        piAuthError ||
          authMessage ||
          "Pi Network authentication is not ready yet. Please wait and try again."
      );
      return;
    }

    if (
      hasError ||
      typeof window ===
        "undefined" ||
      typeof window.Pi ===
        "undefined"
    ) {
      alert(
        "Pi Network payment is not available here. Please open Tororo PiMall Obzolende in the Pi Browser or your Pi App environment."
      );
      return;
    }

    setLoading(true);

    try {
      /* -----------------------------------------------
         Make sure Pi SDK is initialized
      ------------------------------------------------ */

      await window.Pi.init({
        version: "2.0",
        sandbox: true,
      });

      /* -----------------------------------------------
         Create PENDING order on our server
      ------------------------------------------------ */

      const order =
        await createPendingOrder();

      console.log(
        "✅ Pending order:",
        order
      );

      const orderId =
        order.orderId;

      const orderNumber =
        order.orderNumber ||
        orderId;

      const amountPi =
        Number(order.totalPi);

      if (
        !Number.isFinite(
          amountPi
        ) ||
        amountPi <= 0
      ) {
        throw new Error(
          "Invalid Pi payment amount returned by the server."
        );
      }

      /* -----------------------------------------------
         REAL PI PAYMENT
      ------------------------------------------------ */

      console.log(
        "Starting Pi payment:",
        {
          amountPi,
          orderId,
          orderNumber,
        }
      );

      window.Pi.createPayment(
        {
          amount: amountPi,

          memo:
            `Tororo PiMall Order ${orderNumber}`,

          metadata: {
            orderId,
            orderNumber,
            platform:
              "Tororo PiMall Obzolende",
          },
        },

        {
          /* ==========================================
             PI SERVER APPROVAL
          ========================================== */

          onReadyForServerApproval:
            async (
              paymentId: string
            ) => {
              try {
                await approvePiPayment(
                  paymentId
                );
              } catch (error) {
                console.error(
                  "Approval callback error:",
                  error
                );

                alert(
                  error instanceof
                    Error
                    ? error.message
                    : "Pi payment approval failed."
                );

                setLoading(false);
              }
            },

          /* ==========================================
             PI SERVER COMPLETION
          ========================================== */

          onReadyForServerCompletion:
            async (
              paymentId: string,
              txid: string
            ) => {
              try {
                const result =
                  await completePiPayment(
                    paymentId,
                    txid,
                    orderId
                  );

                alert(
                  "Pi payment successful. Your order has been confirmed."
                );

                window.location.href =
                  `/order/${result.orderId || orderId}`;
              } catch (error) {
                console.error(
                  "Completion callback error:",
                  error
                );

                alert(
                  error instanceof
                    Error
                    ? error.message
                    : "Pi payment completion failed."
                );

                setLoading(false);
              }
            },
                      /* ==========================================
             USER CANCELLED PAYMENT
          ========================================== */

          onCancel:
            async (
              paymentId: string
            ) => {
              console.log(
                "Pi payment cancelled:",
                paymentId
              );

              setLoading(false);

              alert(
                "Pi payment was cancelled. Your order remains pending and no stock was deducted."
              );
            },

          /* ==========================================
             PI PAYMENT ERROR
          ========================================== */

          onError:
            async (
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
      console.error(
        "Checkout error:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Unable to start Pi payment."
      );

      setLoading(false);
    }
  }

  /* =====================================================
     CHECKOUT PAGE
  ===================================================== */

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Cart
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            Checkout
          </h1>

          <p className="mt-2 text-muted-foreground">
            Complete your order and pay securely with Pi.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>
                  Payment Information
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="flex items-center gap-3 rounded-lg border p-4">
                  <CreditCard className="h-5 w-5" />

                  <div>
                    <p className="font-medium">
                      Pi Network Payment
                    </p>

                    <p className="text-sm text-muted-foreground">
                      Pay securely using Pi.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">
                      Full Name
                    </Label>

                    <Input
                      id="name"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="phone">
                      Phone Number
                    </Label>

                    <Input
                      id="phone"
                      placeholder="Enter your phone number"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="address">
                      Delivery Address
                    </Label>

                    <Input
                      id="address"
                      placeholder="Enter your delivery address"
                    />
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-lg border p-4">
                  <Shield className="mt-0.5 h-5 w-5" />

                  <div>
                    <p className="font-medium">
                      Secure Pi Payment
                    </p>

                    <p className="text-sm text-muted-foreground">
                      Your payment is processed through the Pi Network payment system.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>
                  Order Summary
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                {cartItems.map(
                  (item: any) => (
                    <div
                      key={
                        item.id ||
                        item.productId
                      }
                      className="flex justify-between gap-4"
                    >
                      <div>
                        <p className="font-medium">
                          {item.product?.name ||
                            "Product"}
                        </p>

                        <p className="text-sm text-muted-foreground">
                          Qty:{" "}
                          {item.quantity}
                        </p>
                      </div>

                      <p className="font-medium">
                        {(
                          Number(
                            item.product?.piPrice ??
                              item.product?.price ??
                              0
                          ) *
                          item.quantity
                        ).toFixed(2)}{" "}
                        Pi
                      </p>
                    </div>
                  )
                )}

                <Separator />

                <div className="flex justify-between">
                  <span>
                    Subtotal
                  </span>

                  <span>
                    {subtotal.toFixed(2)} Pi
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>
                    Shipping
                  </span>

                  <span>
                    {shipping.toFixed(2)} Pi
                  </span>
                </div>

                <Separator />

                <div className="flex justify-between text-lg font-bold">
                  <span>
                    Total
                  </span>

                  <span>
                    {total.toFixed(2)} Pi
                  </span>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  disabled={
                    loading ||
                    cartItems.length === 0 ||
                    !isAuthenticated ||
                    hasError
                  }
                  onClick={
                    handleCheckout
                  }
                >
                  {loading ? (
                    "Processing Pi Payment..."
                  ) : !isAuthenticated ? (
                    authMessage ||
                    "Connecting to Pi..."
                  ) : (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Pay with Pi
                    </>
                  )}
                </Button>

                {hasError && (
                  <p className="text-sm text-destructive">
                    {piAuthError ||
                      "Pi Network authentication is not ready."}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}