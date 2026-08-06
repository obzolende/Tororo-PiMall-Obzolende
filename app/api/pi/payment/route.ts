import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const USER_ID = "cmrjmac3b0000v3qkg7kp471q";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const order = await prisma.order.findUnique({
      where: {
        id: body.orderId,
      },
    });

    if (!order) {
      return NextResponse.json(
        {
          message: "Order not found.",
        },
        {
          status: 404,
        }
      );
    }

    const payment = {
      paymentId:
        "PI-" +
        Date.now().toString(),

      orderId: order.id,

      amount: Number(order.totalPi),

      currency: "PI",

      status: "PENDING",

      memo: `Payment for ${order.orderNumber}`,

      createdAt: new Date(),
    };

    return NextResponse.json({
      success: true,
      message: "Pi payment request created.",
      payment,
    });

  } catch (error) {
    console.error("Pi Payment Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create Pi payment.",
      },
      {
        status: 500,
      }
    );
  }
}