import { NextRequest, NextResponse } from "next/server";

import { BACKEND_URLS } from "@/lib/system-config";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const paymentId = body.paymentId;
    const txid = body.txid;
    const orderId = body.orderId;

    if (!paymentId) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment ID is required.",
        },
        { status: 400 }
      );
    }

    if (!txid) {
      return NextResponse.json(
        {
          success: false,
          message: "Transaction ID is required.",
        },
        { status: 400 }
      );
    }

    if (!orderId) {
      return NextResponse.json(
        {
          success: false,
          message: "Order ID is required.",
        },
        { status: 400 }
      );
    }

    const apiKey = process.env.PI_API_KEY;

    if (!apiKey) {
      console.error("PI_API_KEY is not configured.");

      return NextResponse.json(
        {
          success: false,
          message:
            "Pi payment server configuration is missing.",
        },
        { status: 500 }
      );
    }

    /* --------------------------------
       LOAD ORDER
    -------------------------------- */

    const order = await prisma.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        items: {
          include: {
            product: {
              include: {
                business: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: "Order not found.",
        },
        { status: 404 }
      );
    }

    /* --------------------------------
       CHECK EXISTING ESCROW
    -------------------------------- */

    const existingEscrow =
      await prisma.escrow.findUnique({
        where: {
          orderId: order.id,
        },
      });

    if (
      existingEscrow?.status === "FUNDED" &&
      existingEscrow.transactionId === txid
    ) {
      return NextResponse.json({
        success: true,
        message:
          "Payment has already been completed.",
        orderId: order.id,
        escrow: existingEscrow,
      });
    }

    /* --------------------------------
       COMPLETE PAYMENT WITH PI
    -------------------------------- */

    const response = await fetch(
      BACKEND_URLS.COMPLETE_PAYMENT(paymentId),
      {
        method: "POST",
        headers: {
          Authorization: `Key ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          txid,
        }),
      }
    );

    const paymentData =
      await response.json().catch(() => null);

    if (!response.ok) {
      console.error(
        "Pi completion failed:",
        response.status,
        paymentData
      );

      return NextResponse.json(
        {
          success: false,
          message:
            paymentData?.message ||
            "Pi payment completion failed.",
          data: paymentData,
        },
        { status: response.status }
      );
    }

    const payment =
      paymentData?.payment ??
      paymentData;

    /* --------------------------------
       VERIFY PI PAYMENT STATUS
    -------------------------------- */

    const transactionVerified =
      payment?.status
        ?.transaction_verified === true;

    const developerCompleted =
      payment?.status
        ?.developer_completed === true;

    if (
      !transactionVerified ||
      !developerCompleted
    ) {
      console.error(
        "Pi payment not fully verified:",
        payment
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Pi payment has not passed all verification checks.",
          payment,
        },
        { status: 409 }
      );
    }

    /* --------------------------------
       VERIFY PAYMENT AMOUNT
    -------------------------------- */

    const expectedPi =
      Number(order.totalPi);

    const receivedPi =
      Number(payment?.amount);

    if (
      !Number.isFinite(receivedPi) ||
      Math.abs(receivedPi - expectedPi) >
        0.00000001
    ) {
      console.error(
        "Pi amount mismatch:",
        {
          expectedPi,
          receivedPi,
          paymentId,
        }
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Payment amount does not match the order total.",
          expectedPi,
          receivedPi,
        },
        { status: 409 }
      );
    }

    /* --------------------------------
       FIND SELLER
    -------------------------------- */

    const firstItem = order.items[0];

    if (!firstItem) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Order contains no items.",
        },
        { status: 400 }
      );
    }

    const sellerId =
      firstItem.product.business.ownerId;

    /* --------------------------------
       FINALIZE ORDER
       + STOCK
       + ESCROW
       + CART
       IN ONE TRANSACTION
    -------------------------------- */

    const result =
      await prisma.$transaction(
        async (tx) => {
          /*
           * Re-check stock immediately before
           * reducing inventory.
           */
          for (const item of order.items) {
            const product =
              await tx.product.findUnique({
                where: {
                  id: item.productId,
                },
              });

            if (!product) {
              throw new Error(
                `Product not found: ${item.productId}`
              );
            }

            if (!product.active) {
              throw new Error(
                `${product.name} is no longer available.`
              );
            }

            if (
              product.quantity <
              item.quantity
            ) {
              throw new Error(
                `Insufficient stock for ${product.name}.`
              );
            }
          }

          /*
           * Reduce stock atomically.
           */
          for (const item of order.items) {
            const updated =
              await tx.product.updateMany({
                where: {
                  id: item.productId,
                  active: true,
                  quantity: {
                    gte: item.quantity,
                  },
                },
                data: {
                  quantity: {
                    decrement: item.quantity,
                  },
                },
              });

            if (updated.count !== 1) {
              throw new Error(
                `Unable to reserve stock for product ${item.productId}.`
              );
            }
          }

          /*
           * Create or update escrow.
           */
          let escrow;

          if (existingEscrow) {
            escrow =
              await tx.escrow.update({
                where: {
                  id: existingEscrow.id,
                },
                data: {
                  paymentId,
                  transactionId: txid,
                  amountPi: order.totalPi,
                  status: "FUNDED",
                },
              });
          } else {
            escrow =
              await tx.escrow.create({
                data: {
                  orderId: order.id,
                  buyerId: order.userId,
                  sellerId,
                  paymentId,
                  transactionId: txid,
                  amountPi: order.totalPi,
                  status: "FUNDED",
                },
              });
          }

          /*
           * Confirm the order.
           */
          const updatedOrder =
            await tx.order.update({
              where: {
                id: order.id,
              },
              data: {
                status: "CONFIRMED",
              },
            });

          /*
           * Clear the buyer's cart.
           */
          await tx.cartItem.deleteMany({
            where: {
              cart: {
                userId: order.userId,
              },
            },
          });

          return {
            order: updatedOrder,
            escrow,
          };
        },
        {
          maxWait: 10000,
          timeout: 20000,
        }
      );

    return NextResponse.json({
      success: true,
      message:
        "Pi payment verified. Order confirmed and escrow funded.",
      orderId: result.order.id,
      orderNumber:
        result.order.orderNumber,
      paymentId,
      transactionId: txid,
      totalPi: result.order.totalPi,
      escrow: result.escrow,
    });
  } catch (error) {
    console.error(
      "Pi Completion Route Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to complete Pi payment.",
      },
      { status: 500 }
    );
  }
}