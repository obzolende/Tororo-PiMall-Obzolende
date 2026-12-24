import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { logAdminAction } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Confirm administrator access using the database role.
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized. Administrator access required." },
        { status: 403 }
      );
    }

    // Retrieve payments requiring administrator reconciliation.
    const payments = await prisma.payment.findMany({
      where: {
        status: "RECONCILIATION_REQUIRED",
      },

      orderBy: {
        updatedAt: "asc",
      },

      include: {
        buyer: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },

        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            totalPi: true,
            subtotalPi: true,
            shippingPi: true,
            createdAt: true,

            items: {
              select: {
                id: true,
                quantity: true,
                unitPrice: true,
                unitPiPrice: true,

                product: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },

        escrows: {
          select: {
            id: true,
            businessId: true,
            sellerId: true,
            amountPi: true,
            status: true,
            paymentRecordId: true,
            transactionId: true,
          },
        },

        sellerTransactions: {
          select: {
            id: true,
            businessId: true,
            grossAmountPi: true,
            commissionAmountPi: true,
            netAmountPi: true,
            commissionRate: true,
            status: true,
          },
        },
      },
    });


    // Convert Prisma Decimal values into JSON-safe strings.
    const reconciliationCases = payments.map((payment) => ({
      paymentId: payment.paymentId,
      transactionId: payment.transactionId,
      amountPi: payment.amountPi.toString(),
      status: payment.status,
      verifiedAt: payment.verifiedAt,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,

      buyer: payment.buyer,

      order: {
        id: payment.order.id,
        orderNumber: payment.order.orderNumber,
        status: payment.order.status,
        totalPi: payment.order.totalPi.toString(),
        subtotalPi: payment.order.subtotalPi.toString(),
        shippingPi: payment.order.shippingPi.toString(),
        createdAt: payment.order.createdAt,

        items: payment.order.items.map((item) => ({
          id: item.id,
          quantity: item.quantity,
          unitPrice: item.unitPrice.toString(),
          unitPiPrice: item.unitPiPrice?.toString() ?? null,
          product: item.product,
        })),
      },

      escrowRecords: payment.escrows.map((escrow) => ({
        ...escrow,
        amountPi: escrow.amountPi.toString(),
      })),

      sellerTransactions: payment.sellerTransactions.map(
        (transaction) => ({
          ...transaction,
          grossAmountPi: transaction.grossAmountPi.toString(),
          commissionAmountPi:
            transaction.commissionAmountPi.toString(),
          netAmountPi: transaction.netAmountPi.toString(),
          commissionRate: transaction.commissionRate.toString(),
        })
      ),

      checks: {
        hasTransactionId: Boolean(payment.transactionId),
        hasEscrowRecords: payment.escrows.length > 0,
        hasSellerTransactions:
          payment.sellerTransactions.length > 0,
        orderStillPending: payment.order.status === "PENDING",
      },
    }));

    // Record administrator access to reconciliation records.
    await logAdminAction({
      adminId: admin.id,
      action: "VIEW_RECONCILIATION",
      entityType: "PAYMENT_RECONCILIATION",
      description:
        "Administrator accessed the Pi payment reconciliation records.",
      metadata: {
        totalCases: reconciliationCases.length,
        paymentStatuses: ["RECONCILIATION_REQUIRED"],
      },
    });

    // Return successful response.
    return NextResponse.json({
      success: true,
      totalCases: reconciliationCases.length,
      reconciliationCases,
    });
  } catch (error) {
    console.error("Admin reconciliation GET error:", error);

    return NextResponse.json(
      {
        error: "Unable to retrieve payment reconciliation records.",
      },
      { status: 500 }
    );
  }
}
