import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const USER_ID = "cmrjmac3b0000v3qkg7kp471q";

export async function GET() {
  try {
    const cart = await prisma.cart.findFirst({
      where: {
        userId: USER_ID,
      },
      include: {
        items: {
          include: {
            product: {
              include: {
                business: true,
                category: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(cart);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Unable to load cart." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    let cart = await prisma.cart.findFirst({
      where: {
        userId: USER_ID,
      },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: {
          userId: USER_ID,
        },
      });
    }

    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId: body.productId,
      },
    });

    if (existingItem) {
      await prisma.cartItem.update({
        where: {
          id: existingItem.id,
        },
        data: {
          quantity: {
            increment: 1,
          },
        },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: body.productId,
          quantity: 1,
        },
      });
    }

    return NextResponse.json({
      message: "Product added to cart.",
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Unable to add product." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json();

    await prisma.cartItem.delete({
      where: {
        id: body.cartItemId,
      },
    });

    return NextResponse.json({
      message: "Product removed from cart.",
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Unable to remove product." },
      { status: 500 }
    );
  }
}