import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    console.log("Callback body:", body);

    const { paymentId, txid, orderId } = body;

    if (!orderId) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing orderId.",
        },
        {
          status: 400,
        }
      );
    }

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
        {
          status: 404,
        }
      );
    }

    if (order.totalPi == null) {
      return NextResponse.json(
        {
          success: false,
          message: "Order totalPi is missing.",
        },
        {
          status: 400,
        }
      );
    }

    const firstItem = order.items[0];

    if (!firstItem) {
      return NextResponse.json(
        {
          success: false,
          message: "Order contains no items.",
        },
        {
          status: 400,
        }
      );
    }

    const sellerId = firstItem.product.business.ownerId;

    await prisma.order.update({
      where: {
        id: order.id,
      },
      data: {
        status: "CONFIRMED",
      },
    });

    const existingEscrow = await prisma.escrow.findUnique({
      where: {
        orderId: order.id,
      },
    });

    if (existingEscrow) {
      return NextResponse.json({
        success: true,
        message: "Escrow already exists.",
        escrow: existingEscrow,
      });
    }

    const escrow = await prisma.escrow.create({
      data: {
        orderId: order.id,
        buyerId: order.userId,
        sellerId,
        paymentId: paymentId ?? null,
        transactionId: txid ?? null,
        amountPi: order.totalPi,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Order confirmed and escrow created successfully.",
      escrow,
    });
  } catch (error: any) {
    console.error("CALLBACK ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: error?.message ?? "Callback failed.",
      },
      {
        status: 500,
      }
    );
  }
}