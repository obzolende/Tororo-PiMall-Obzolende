import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const USER_ID = "cmrjmac3b0000v3qkg7kp471q";

export async function POST(request: Request) {
  try {
   const body = {};
    const cart = await prisma.cart.findFirst({
      where: {
        userId: USER_ID,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        {
          message: "Cart is empty.",
        },
        {
          status: 400,
        }
      );
    }

    const total = cart.items.reduce(
      (sum, item) =>
        sum +
        Number(item.product.piPrice ?? item.product.price) *
          item.quantity,
      0
    );

    return NextResponse.json({
      message: "Checkout validated.",
      total,
      shippingAddress: null,
      cartItems: cart.items.length,
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Checkout failed.",
      },
      {
        status: 500,
      }
    );
  }
}