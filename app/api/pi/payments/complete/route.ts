
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { Prisma } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { BACKEND_URLS } from "@/lib/system-config";
import { prisma } from "@/lib/prisma";

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function roundPi(value: number): number {
  return Number(value.toFixed(8));
}

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate the buyer.
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const paymentId = body.paymentId;
    const txid = body.txid;
    const orderId = body.orderId;

    if (
      typeof paymentId !== "string" ||
      typeof txid !== "string" ||
      typeof orderId !== "string" ||
      !paymentId.trim() ||
      !txid.trim() ||
      !orderId.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Payment ID, transaction ID and order ID are required.",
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
          message: "Pi payment server configuration is missing.",
        },
        { status: 500 }
      );
    }

    // 2. Find the buyer and their linked Pi account.
const buyer = await prisma.user.findUnique({
  where: { email: session.user.email },
  select: {
    id: true,
    piUid: true,
  },
});

if (!buyer) {
  return NextResponse.json(
    { success: false, message: "Buyer account not found." },
    { status: 404 }
  );
}

if (!buyer.piUid) {
  return NextResponse.json(
    {
      success: false,
      message: "Link your Pi Network account before completing payment.",
    },
    { status: 403 }
  );
}

    // 3. Load the order and its seller/business information.
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: {
              include: {
                business: {
                  select: {
                    id: true,
                    ownerId: true,
                    active: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    if (order.userId !== buyer.id) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to complete this order.",
        },
        { status: 403 }
      );
    }

    // 4. Check for an existing payment and prevent duplicate processing.
const existingPayment = await prisma.payment.findUnique({
  where: { paymentId },
  include: {
    escrows: true,
    sellerTransactions: true,
  },
});
if (existingPayment) {
  if (
    existingPayment.orderId !== order.id ||
    existingPayment.buyerId !== buyer.id
  ) {
    return NextResponse.json(
      {
        success: false,
        message:
          "This payment ID is already associated with another order or buyer.",
      },
      { status: 409 }
    );
  }

  if (
    existingPayment.transactionId &&
    existingPayment.transactionId !== txid
  ) {
    return NextResponse.json(
      {
        success: false,
        message:
          "This payment ID is already associated with another transaction.",
      },
      { status: 409 }
    );
  }



  // Protect against failed or cancelled payments.
  if (
  existingPayment.status !== "PENDING" &&
  existingPayment.status !== "APPROVED" &&
  existingPayment.status !== "RECONCILIATION_REQUIRED"
) {
    return NextResponse.json(
      {
        success: false,
        message:
          `This payment cannot be completed because its current status is ${existingPayment.status}.`,
      },
      { status: 409 }
    );
  }
}

    // 5. Group order items by business.
    const businessGroups = new Map<
      string,
      {
        businessId: string;
        sellerId: string;
        grossAmount: number;
        grossAmountPi: number;
      }
    >();

    for (const item of order.items) {
      const product = item.product;
      const business = product.business;

      if (!product.active || !business.active) {
        return NextResponse.json(
          {
            success: false,
            message: `${product.name} or its business is no longer available.`,
          },
          { status: 409 }
        );
      }

      if (
        item.unitPiPrice === null ||
        item.unitPiPrice === undefined
      ) {
        return NextResponse.json(
          {
            success: false,
            message: `Pi price is missing for ${product.name}.`,
          },
          { status: 409 }
        );
      }

      const grossAmount =
        Number(item.unitPrice) * item.quantity;

      const grossAmountPi =
        Number(item.unitPiPrice) * item.quantity;

      if (
        !Number.isFinite(grossAmount) ||
        !Number.isFinite(grossAmountPi) ||
        grossAmount < 0 ||
        grossAmountPi < 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message: `Invalid price information for ${product.name}.`,
          },
          { status: 409 }
        );
      }

      const existingGroup = businessGroups.get(business.id);

      if (existingGroup) {
        existingGroup.grossAmount += grossAmount;
        existingGroup.grossAmountPi += grossAmountPi;
      } else {
        businessGroups.set(business.id, {
          businessId: business.id,
          sellerId: business.ownerId,
          grossAmount,
          grossAmountPi,
        });
      }
    }

    // 6. Verify the order total against product prices and shipping.
    const productTotalPi = Array.from(
      businessGroups.values()
    ).reduce(
      (sum, group) => sum + group.grossAmountPi,
      0
    );

    const expectedPi = Number(order.totalPi);

    const calculatedTotalPi =
      productTotalPi + Number(order.shippingPi);

    if (
      !Number.isFinite(expectedPi) ||
      Math.abs(calculatedTotalPi - expectedPi) > 0.00000001
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Order items and shipping do not match the order Pi total.",
          expectedPi,
          calculatedTotalPi,
        },
        { status: 409 }
      );
    }

    // 7. Retrieve the current payment status from Pi first.
const getPiPayment = async () => {
  const piResponse = await fetch(
    BACKEND_URLS.GET_PAYMENT(paymentId),
    {
      method: "GET",
      headers: {
        Authorization: `Key ${apiKey}`,
        Accept: "application/json",
      },
      cache: "no-store",
    }
  );

  const piData = await piResponse.json().catch(() => null);

  return {
    response: piResponse,
    payment: piData?.payment ?? piData,
  };
};

const initialPiCheck = await getPiPayment();

if (!initialPiCheck.response.ok || !initialPiCheck.payment) {
  console.error(
    "Unable to retrieve Pi payment:",
    initialPiCheck.payment
  );

  return NextResponse.json(
    {
      success: false,
      message: "Unable to retrieve payment status from Pi Network.",
    },
    { status: 502 }
  );
}

let piPayment = initialPiCheck.payment;

// Verify the Pi payment belongs to the authenticated buyer.
if (piPayment.user_uid !== buyer.piUid) {
  return NextResponse.json(
    {
      success: false,
      message: "This Pi payment does not belong to your account.",
    },
    { status: 403 }
  );
}

// Verify that Pi returned the requested payment.
if (piPayment.identifier !== paymentId) {
  return NextResponse.json(
    {
      success: false,
      message: "Pi payment identifier mismatch.",
    },
    { status: 409 }
  );
}

// Accept payments only from a user to this app.
if (piPayment.direction !== "user_to_app") {
  return NextResponse.json(
    {
      success: false,
      message: "This is not a valid user-to-app Pi payment.",
    },
    { status: 409 }
  );
}

// Accept payments only from the Pi Testnet environment.
if (piPayment.network !== "Pi Testnet") {
  return NextResponse.json(
    {
      success: false,
      message: "Payment was not made on the configured Pi Testnet network.",
    },
    { status: 409 }
  );
}

// Verify that this Pi payment belongs to the requested marketplace order.
if (
  !piPayment.metadata ||
  piPayment.metadata.orderId !== order.id ||
  piPayment.metadata.orderNumber !== order.orderNumber ||
  piPayment.metadata.platform !== "Tororo PiMall Obzolende"
) {
  return NextResponse.json(
    {
      success: false,
      message: "Pi payment metadata does not match this order.",
    },
    { status: 409 }
  );
}
// Reject cancelled payments.
if (
  piPayment.status?.cancelled === true ||
  piPayment.status?.user_cancelled === true
) {
  return NextResponse.json(
    {
      success: false,
      message: "This Pi payment has been cancelled.",
    },
    { status: 409 }
  );
}

// 8. Verify the blockchain transaction and payment amount.
const receivedPi = Number(piPayment.amount);
const piTransactionId = piPayment.transaction?.txid;

if (
  piPayment.status?.transaction_verified !== true ||
  piPayment.transaction?.verified !== true ||
  piTransactionId !== txid
) {
  return NextResponse.json(
    {
      success: false,
      message:
        "Pi payment transaction could not be verified or its transaction ID does not match.",
    },
    { status: 409 }
  );
}

if (
  !Number.isFinite(receivedPi) ||
  Math.abs(receivedPi - expectedPi) > 0.00000001
) {
  console.error("Pi amount mismatch:", {
    expectedPi,
    receivedPi,
    paymentId,
  });

  return NextResponse.json(
    {
      success: false,
      message: "Payment amount does not match the order total.",
    },
    { status: 409 }
  );
}

// 9. Complete payment with Pi only if it is not already completed.
// This supports recovery after an interrupted database transaction.
if (piPayment.status?.developer_completed !== true) {
  const completionResponse = await fetch(
    BACKEND_URLS.COMPLETE_PAYMENT(paymentId),
    {
      method: "POST",
      headers: {
        Authorization: `Key ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ txid }),
    }
  );

  const completionData = await completionResponse
    .json()
    .catch(() => null);

  if (completionResponse.ok) {
    piPayment = completionData?.payment ?? completionData;
  } else {
    console.error(
      "Pi completion response was unsuccessful. Checking payment status again:",
      completionResponse.status,
      completionData
    );

    const recoveryCheck = await getPiPayment();

   if (
  recoveryCheck.response.ok &&
  recoveryCheck.payment?.identifier === paymentId &&
  recoveryCheck.payment?.user_uid === buyer.piUid &&
  recoveryCheck.payment?.status?.developer_completed === true
) {
      piPayment = recoveryCheck.payment;
    } else {
      return NextResponse.json(
        {
          success: false,
          message:
            "Pi payment completion could not be confirmed. Please contact support before retrying.",
        },
        { status: 502 }
      );
    }
  }
}

// Final verification before saving marketplace records.
if (
  piPayment?.identifier !== paymentId ||
  piPayment?.user_uid !== buyer.piUid ||
  piPayment?.direction !== "user_to_app" ||
  piPayment?.network !== "Pi Testnet" ||
  piPayment?.metadata?.orderId !== order.id ||
  piPayment?.metadata?.orderNumber !== order.orderNumber ||
  piPayment?.metadata?.platform !== "Tororo PiMall Obzolende" ||
  piPayment?.status?.cancelled === true ||
  piPayment?.status?.user_cancelled === true ||
  piPayment?.status?.transaction_verified !== true ||
  piPayment?.status?.developer_completed !== true ||
  piPayment?.transaction?.verified !== true ||
  piPayment?.transaction?.txid !== txid ||
  !Number.isFinite(Number(piPayment?.amount)) ||
 Math.abs(Number(piPayment?.amount) - expectedPi) > 0.00000001
) {
  console.error(
    "Final Pi payment verification failed:",
    piPayment
  );

  return NextResponse.json(
    {
      success: false,
      message:
        "Pi payment has not passed all final verification checks.",
    },
    { status: 409 }
  );
}

// Return existing records after fresh Pi verification.
if (existingPayment?.status === "COMPLETED") {
  return NextResponse.json({
    success: true,
    message: "Payment has already been completed.",
    orderId: order.id,
    orderNumber: order.orderNumber,
    payment: existingPayment,
    escrows: existingPayment.escrows,
    sellerTransactions: existingPayment.sellerTransactions,
  });
}

// Persist Pi confirmation before marketplace processing.
// This allows recovery if the following database transaction fails.
const reconciliationPayment = await prisma.payment.upsert({
  where: { paymentId },

  create: {
    orderId: order.id,
    buyerId: buyer.id,
    paymentId,
    transactionId: txid,
    amountPi: order.totalPi,
    status: "RECONCILIATION_REQUIRED",
    verifiedAt: new Date(),
  },

  update: {
    transactionId: txid,
    amountPi: order.totalPi,
    status: "RECONCILIATION_REQUIRED",
    verifiedAt: new Date(),
  },
});

    // 9. Save marketplace records atomically.
    const result = await (async () => {
  const maxAttempts = 3;

  for (
    let attempt = 1;
    attempt <= maxAttempts;
    attempt++
  ) {
    try {
      return await prisma.$transaction(
     async (tx) => {

  const paymentBeforeUpdate = await tx.payment.findUnique({
    where: { paymentId },
  });

  // Re-check payment ownership inside the database transaction.
  // Ownership and status checks go here.

  // Claim the order to prevent duplicate processing.
  const claimedOrder = await tx.order.updateMany({
              where: {
            id: order.id,
            userId: buyer.id,
            status: "PENDING",
          },
          data: {
            status: "CONFIRMED",
          },
        });

        if (claimedOrder.count !== 1) {
          throw new Error(
            "This order has already been processed or is no longer pending."
          );
        }

        // Re-check and reserve inventory.
        for (const item of order.items) {
          const updated = await tx.product.updateMany({
            where: {
              id: item.productId,
              active: true,
              quantity: { gte: item.quantity },
            },
            data: {
              quantity: { decrement: item.quantity },
            },
          });

          if (updated.count !== 1) {
            throw new Error(
              `Insufficient stock for ${item.product.name}.`
            );
          }
        }

      // Re-check payment ownership inside the database transaction.


if (
  paymentBeforeUpdate &&
  (
    paymentBeforeUpdate.orderId !== order.id ||
    paymentBeforeUpdate.buyerId !== buyer.id ||
    (
      paymentBeforeUpdate.transactionId &&
      paymentBeforeUpdate.transactionId !== txid
    )
  )
) {
  throw new Error(
    "Payment ownership or transaction mismatch."
  );
}

// Only pending or approved payments can be completed.
if (
  paymentBeforeUpdate &&
  paymentBeforeUpdate.status !== "PENDING" &&
  paymentBeforeUpdate.status !== "APPROVED" &&
  paymentBeforeUpdate.status !== "RECONCILIATION_REQUIRED"
) {
  throw new Error(
    "Payment is not in a completable status."
  );
}
// Create or update the completed Payment record.
const paymentRecord = await tx.payment.upsert({
  where: { paymentId },
  create: {
    orderId: order.id,
    buyerId: buyer.id,
    paymentId,
    transactionId: txid,
    amountPi: order.totalPi,
    status: "COMPLETED",
    verifiedAt: new Date(),
    completedAt: new Date(),
  },
  update: {
    transactionId: txid,
    amountPi: order.totalPi,
    status: "COMPLETED",
    verifiedAt: new Date(),
    completedAt: new Date(),
  },
});
        const createdEscrows = [];
        const createdSellerTransactions = [];

        // 10. Create escrow and seller transaction per business.
        for (const group of businessGroups.values()) {
          // Calculate the current UTC calendar month.
          const monthlyStart = new Date();
          monthlyStart.setUTCDate(1);
          monthlyStart.setUTCHours(0, 0, 0, 0);

          const nextMonth = new Date(monthlyStart);
          nextMonth.setUTCMonth(
            nextMonth.getUTCMonth() + 1
          );

          // Read previous sales for this business in UGX.
          const previousSales =
            await tx.sellerTransaction.findMany({
              where: {
                businessId: group.businessId,
                createdAt: {
                  gte: monthlyStart,
                  lt: nextMonth,
                },
                status: { not: "CANCELLED" },
              },
              select: {
                grossAmount: true,
              },
            });

          const monthlySales = previousSales.reduce(
            (sum, sale) =>
              sum + Number(sale.grossAmount),
            0
          );

          // Include this order in the monthly sales total.
          const projectedMonthlySales =
            monthlySales + group.grossAmount;

          // Find the highest active qualifying commission tier.
          const projectedSalesDecimal = new Prisma.Decimal(
  projectedMonthlySales.toFixed(2)
);

const tier = await tx.commissionTier.findFirst({
  where: {
    active: true,
    minMonthlySales: {
      lte: projectedSalesDecimal,
    },
    OR: [
      {
        maxMonthlySales: null,
      },
      {
        maxMonthlySales: {
          gte: projectedSalesDecimal,
        },
      },
    ],
  },
  orderBy: {
    minMonthlySales: "desc",
  },
});

          if (!tier) {
            throw new Error(
              `No active commission tier found for business ${group.businessId}.`
            );
          }

          const commissionRate =
            Number(tier.commissionRate);

          if (
            !Number.isFinite(commissionRate) ||
            commissionRate < 0 ||
            commissionRate > 100
          ) {
            throw new Error(
              `Invalid commission rate configured for tier ${tier.name}.`
            );
          }

          // Calculate seller gross, commission and net amounts.
          const grossAmount = roundMoney(
            group.grossAmount
          );

          const grossAmountPi = roundPi(
            group.grossAmountPi
          );

          const commissionAmount = roundMoney(
            grossAmount * commissionRate / 100
          );

          const commissionAmountPi = roundPi(
            grossAmountPi * commissionRate / 100
          );

          const netAmount = roundMoney(
            grossAmount - commissionAmount
          );

          const netAmountPi = roundPi(
            grossAmountPi - commissionAmountPi
          );

          // Create funded escrow for this business.
          const escrow = await tx.escrow.create({
            data: {
              orderId: order.id,
              buyerId: buyer.id,
              sellerId: group.sellerId,
              businessId: group.businessId,
              paymentId,
              paymentRecordId: paymentRecord.id,
              transactionId: txid,
              amountPi: new Prisma.Decimal(
                grossAmountPi.toFixed(8)
              ),
              status: "FUNDED",
            },
          });

          // Record seller earnings and commission.
          const sellerTransaction =
            await tx.sellerTransaction.create({
              data: {
                orderId: order.id,
                businessId: group.businessId,
                paymentRecordId: paymentRecord.id,
                grossAmount: new Prisma.Decimal(
                  grossAmount.toFixed(2)
                ),
                commissionAmount: new Prisma.Decimal(
                  commissionAmount.toFixed(2)
                ),
                netAmount: new Prisma.Decimal(
                  netAmount.toFixed(2)
                ),
                grossAmountPi: new Prisma.Decimal(
                  grossAmountPi.toFixed(8)
                ),
                commissionAmountPi: new Prisma.Decimal(
                  commissionAmountPi.toFixed(8)
                ),
                netAmountPi: new Prisma.Decimal(
                  netAmountPi.toFixed(8)
                ),
                commissionRate: new Prisma.Decimal(
                  commissionRate.toFixed(2)
                ),
              },
            });

          createdEscrows.push(escrow);
          createdSellerTransactions.push(
            sellerTransaction
          );
        }

        // 11. Clear the buyer's cart after successful processing.
        await tx.cartItem.deleteMany({
          where: {
            cart: {
              userId: buyer.id,
            },
          },
        });

        const updatedOrder =
          await tx.order.findUniqueOrThrow({
            where: { id: order.id },
          });

               return {
          order: updatedOrder,
          payment: paymentRecord,
          escrows: createdEscrows,
          sellerTransactions: createdSellerTransactions,
        };
            },
      {
        maxWait: 10000,
        timeout: 20000,
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      }
      );
    } catch (error) {
      const errorCode =
        typeof error === "object" &&
        error !== null &&
        "code" in error
          ? error.code
          : undefined;

      if (
        errorCode !== "P2034" ||
        attempt === maxAttempts
      ) {
        throw error;
      }

      console.warn(
        `Transaction conflict. Retrying attempt ${attempt + 1} of ${maxAttempts}.`
      );

      await new Promise((resolve) =>
  setTimeout(resolve, 200 * attempt)
);
    }
  }
  throw new Error(
    "Marketplace transaction could not be completed after retries."
  );
})();
    // 12. Return successful payment result.
    return NextResponse.json({
      success: true,
      message:
        "Pi payment verified. Payment records created and escrow funded.",
      orderId: result.order.id,
      orderNumber: result.order.orderNumber,
      payment: result.payment,
      escrows: result.escrows,
      sellerTransactions: result.sellerTransactions,
    });
    } catch (error) {
    console.error("Pi Completion Route Error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "An unexpected error occurred while completing your Pi payment. Please contact support if the payment was deducted.",
      },
      { status: 500 }
    );
  }
}