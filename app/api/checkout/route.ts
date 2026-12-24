import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const SHIPPING_PI = 5;

export async function POST() {
  try {
    /* --------------------------------
       AUTHENTICATED BUYER
    -------------------------------- */

    const session =
      await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        {
          message:
            "Unauthorized. Please log in before checkout.",
        },
        { status: 401 }
      );
    }

    const user =
      await prisma.user.findUnique({
        where: {
          email: session.user.email,
        },
      });

    if (!user) {
      return NextResponse.json(
        {
          message: "User not found.",
        },
        { status: 404 }
      );
    }

    /* --------------------------------
       LOAD BUYER CART
    -------------------------------- */

    const cart =
      await prisma.cart.findFirst({
        where: {
          userId: user.id,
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

    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        {
          message: "Cart is empty.",
        },
        { status: 400 }
      );
    }
/* --------------------------------
   ENSURE ONE BUSINESS PER ORDER
-------------------------------- */

const businessIds = new Set(
  cart.items.map((item) => item.product.business.id)
);

if (businessIds.size !== 1) {
  return NextResponse.json(
    {
      message:
        "Please checkout products from one business at a time. Remove products from other businesses to continue.",
    },
    { status: 400 }
  );
}
    /* --------------------------------
       VERIFY PRODUCTS AND STOCK
    -------------------------------- */

    for (const item of cart.items) {
      const product = item.product;

      if (!product.active) {
        return NextResponse.json(
          {
            message:
              `${product.name} is no longer available for purchase.`,
          },
          { status: 400 }
        );
      }

      if (item.quantity <= 0) {
        return NextResponse.json(
          {
            message:
              `Invalid quantity for ${product.name}.`,
          },
          { status: 400 }
        );
      }

      if (product.quantity < item.quantity) {
        return NextResponse.json(
          {
            message:
              `Insufficient stock for ${product.name}. Available stock: ${product.quantity}.`,
          },
          { status: 400 }
        );
      }

      if (product.price == null) {
        return NextResponse.json(
          {
            message:
              `${product.name} does not have a valid UGX price.`,
          },
          { status: 400 }
        );
      }
    }

/* --------------------------------
   VALIDATE PI PRODUCT PRICES
-------------------------------- */

const productsWithoutPiPrice =
  cart.items.filter(
    (item) =>
      item.product.piPrice == null ||
      !Number.isFinite(
        Number(item.product.piPrice)
      ) ||
      Number(item.product.piPrice) <= 0
  );

if (productsWithoutPiPrice.length > 0) {
  return NextResponse.json(
    {
      message:
        "Some products do not have valid Pi prices. Please contact the sellers before checkout.",
      products: productsWithoutPiPrice.map(
        (item) => item.product.name
      ),
    },
    { status: 400 }
  );
}

    /* --------------------------------
       CALCULATE TOTALS
    -------------------------------- */

    const subtotalUGX =
      cart.items.reduce(
        (sum, item) =>
          sum +
          Number(item.product.price) *
            item.quantity,
        0
      );
    const subtotalPi =
  cart.items.reduce(
    (sum, item) =>
      sum +
      Number(item.product.piPrice) *
        item.quantity,
    0
  );
    const shippingPi =
      cart.items.length > 0
        ? SHIPPING_PI
        : 0;

    const totalPi =
      subtotalPi + shippingPi;

    const totalAmount =
      subtotalUGX;
    /* --------------------------------
       PREVENT DUPLICATE ACTIVE ORDERS
    -------------------------------- */

    const existingOrder =
      await prisma.order.findFirst({
        where: {
          userId: user.id,
          status: "PENDING",
        },
        include: {
          items: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

    if (existingOrder) {
      const sameItems =
        existingOrder.items.length === cart.items.length &&
        cart.items.every((cartItem) => {
          const orderItem = existingOrder.items.find(
            (item) => item.productId === cartItem.productId
          );

          return (
            orderItem !== undefined &&
            orderItem.quantity === cartItem.quantity &&
            Number(orderItem.unitPrice) ===
              Number(cartItem.product.price) &&
            Number(orderItem.unitPiPrice ?? orderItem.unitPrice) ===
             Number(cartItem.product.piPrice)
          );
        });

      const sameTotals =
        Number(existingOrder.totalAmount) === totalAmount &&
        Math.abs(
          Number(existingOrder.totalPi) - totalPi
        ) <= 0.00000001;

      if (!sameItems || !sameTotals) {
        return NextResponse.json(
          {
            message:
              "Your previous pending order does not match your current cart. Please resolve that order before starting another checkout.",
          },
          { status: 409 }
        );
      }

      return NextResponse.json({
        message: "Your matching pending order already exists.",
        orderId: existingOrder.id,
        orderNumber: existingOrder.orderNumber,
        totalAmount: existingOrder.totalAmount,
        totalPi: existingOrder.totalPi,
        shippingPi,
      });
    }

    /* --------------------------------
       ORDER NUMBER
    -------------------------------- */

    const orderNumber =
      "TPM-" +
      new Date()
        .toISOString()
        .slice(0, 10)
        .replace(/-/g, "") +
      "-" +
      Date.now();

    /* --------------------------------
       CREATE PENDING ORDER
       AND ORDER ITEMS

       IMPORTANT:
       Stock is NOT reduced here.
       Cart is NOT cleared here.

       Those actions happen only after
       successful Pi payment completion.
    -------------------------------- */

    const order =
      await prisma.$transaction(
        async (tx) => {
          const newOrder =
  await tx.order.create({
    data: {
      orderNumber,
      userId: user.id,
      totalAmount,
      subtotalPi,
      shippingPi,
      totalPi,
      status: "PENDING",
    },
  });

          await tx.orderItem.createMany({
            data: cart.items.map(
              (item) => ({
                orderId: newOrder.id,
                productId:
                  item.productId,
                quantity:
                  item.quantity,
                unitPrice:
                  item.product.price,
                unitPiPrice:
                  item.product.piPrice,
              })
            ),
          });

          return newOrder;
        }
      );

    /* --------------------------------
       RESPONSE
    -------------------------------- */

    return NextResponse.json({
      message:
        "Pending order created successfully.",
      orderId: order.id,
      orderNumber:
        order.orderNumber,
      totalAmount:
        order.totalAmount,
      totalPi:
        order.totalPi,
      shippingPi,
    });
  } catch (error) {
    console.error(
      "Checkout Error:",
      error
    );

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Checkout failed.",
      },
      { status: 500 }
    );
  }
}