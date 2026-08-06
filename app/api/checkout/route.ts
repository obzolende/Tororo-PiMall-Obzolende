import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const USER_ID = "cmrjmac3b0000v3qkg7kp471q";

export async function POST() {
  try {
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

    const totalAmount = cart.items.reduce(
      (sum, item) =>
        sum +
        Number(item.product.price) * item.quantity,
      0
    );

    const totalPi = cart.items.reduce(
      (sum, item) =>
        sum +
        Number(item.product.piPrice ?? item.product.price) *
          item.quantity,
      0
    );

    const orderNumber =
      "TPM-" +
      new Date()
        .toISOString()
        .slice(0, 10)
        .replace(/-/g, "") +
      "-" +
      Date.now();

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: USER_ID,
        totalAmount,
        totalPi,
        status: "PENDING",
      },
    });
        await prisma.orderItem.createMany({
      data: cart.items.map((item) => ({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.product.price,
        unitPiPrice: item.product.piPrice,
      })),
    });

    await prisma.cartItem.deleteMany({
      where: {
        cartId: cart.id,
      },
    });

    await prisma.cart.delete({
      where: {
        id: cart.id,
      },
    });

    return NextResponse.json({
      message: "Order created successfully.",
      orderId: order.id,
      orderNumber: order.orderNumber,
      totalAmount: order.totalAmount,
      totalPi: order.totalPi,
    });

  } catch (error) {
    console.error("Checkout Error:", error);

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