
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const USER_ID = "cmrjmac3b0000v3qkg7kp471q";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const orderId =
      typeof body?.orderId === "string"
        ? body.orderId.trim()
        : "";

    if (!orderId) {
      return NextResponse.json(
        {
          success: false,
          message: "Order ID is required.",
        },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: {
        id: orderId,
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

    if (order.userId !== USER_ID) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to access this order.",
        },
        { status: 403 }
      );
    }

    const payment = {
      paymentId: `PI-${Date.now()}`,
      orderId: order.id,
      amount: Number(order.totalPi),
      currency: "PI",
      status: "PENDING",
      memo: `Payment for ${order.orderNumber}`,
      createdAt: new Date(),
    };

    return NextResponse.json(
      {
        success: true,
        message: "Pi payment request created.",
        payment,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Pi Payment Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create Pi payment.",
      },
      { status: 500 }
    );
  }
}
