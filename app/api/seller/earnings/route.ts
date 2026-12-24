
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { UserRole, UserStatus, OrderStatus } from "@prisma/client";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    const userId = (session?.user as { id?: string } | undefined)?.id;

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        role: true,
        status: true,
        businesses: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    if (
      user.role !== UserRole.SELLER ||
      user.status !== UserStatus.ACTIVE
    ) {
      return NextResponse.json(
        { message: "Active seller access required." },
        { status: 403 }
      );
    }

    const businessIds = user.businesses.map(
      (business) => business.id
    );

    if (businessIds.length === 0) {
      return NextResponse.json({
        totalSalesPi: 0,
        totalSalesUgx: 0,
        deliveredSalesPi: 0,
        deliveredSalesUgx: 0,
        pendingSalesPi: 0,
        pendingSalesUgx: 0,
        sellerEarningsPi: 0,
        sellerEarningsUgx: 0,
        totalOrders: 0,
        deliveredOrders: 0,
        pendingOrders: 0,
        recentEarnings: [],
      });
    }

    const orderItems = await prisma.orderItem.findMany({
      where: {
        product: {
          businessId: {
            in: businessIds,
          },
        },
      },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            createdAt: true,
          },
        },
        product: {
          select: {
            id: true,
            name: true,
            businessId: true,
          },
        },
      },
      orderBy: {
        order: {
          createdAt: "desc",
        },
      },
    });

    let totalSalesPi = 0;
    let totalSalesUgx = 0;

    let deliveredSalesPi = 0;
    let deliveredSalesUgx = 0;

    let pendingSalesPi = 0;
    let pendingSalesUgx = 0;

    const orderMap = new Map<
      string,
      {
        id: string;
        orderNumber: string;
        status: OrderStatus;
        createdAt: Date;
      }
    >();

    for (const item of orderItems) {
      const quantity = item.quantity;

      const piValue =
        item.unitPiPrice != null
          ? Number(item.unitPiPrice) * quantity
          : 0;

      const ugxValue =
        item.unitPrice != null
          ? Number(item.unitPrice) * quantity
          : 0;

      totalSalesPi += piValue;
      totalSalesUgx += ugxValue;

      if (item.order.status === OrderStatus.DELIVERED) {
        deliveredSalesPi += piValue;
        deliveredSalesUgx += ugxValue;
      }

      if (
        item.order.status === OrderStatus.PENDING ||
        item.order.status === OrderStatus.CONFIRMED ||
        item.order.status === OrderStatus.PROCESSING ||
        item.order.status === OrderStatus.SHIPPED
      ) {
        pendingSalesPi += piValue;
        pendingSalesUgx += ugxValue;
      }

      orderMap.set(item.order.id, item.order);
    }

    const orders = Array.from(orderMap.values());

    const deliveredOrders = orders.filter(
      (order) => order.status === OrderStatus.DELIVERED
    ).length;

    const pendingOrders = orders.filter(
      (order) =>
        order.status === OrderStatus.PENDING ||
        order.status === OrderStatus.CONFIRMED ||
        order.status === OrderStatus.PROCESSING ||
        order.status === OrderStatus.SHIPPED
    ).length;

    /*
     * Seller earnings currently equal delivered sales.
     *
     * This is gross sales, not final payable settlement.
     * Platform commissions, refunds and escrow releases
     * must be applied by the settlement system.
     */
    const sellerEarningsPi = deliveredSalesPi;
    const sellerEarningsUgx = deliveredSalesUgx;

    const recentEarnings = orders
      .slice(0, 10)
      .map((order) => {
        const orderItemsForOrder = orderItems.filter(
          (item) => item.order.id === order.id
        );

        let orderPi = 0;
        let orderUgx = 0;

        for (const item of orderItemsForOrder) {
          orderPi +=
            item.unitPiPrice != null
              ? Number(item.unitPiPrice) * item.quantity
              : 0;

          orderUgx +=
            item.unitPrice != null
              ? Number(item.unitPrice) * item.quantity
              : 0;
        }

        return {
          id: order.id,
          orderNumber: order.orderNumber,
          status: order.status,
          createdAt: order.createdAt,
          piAmount: orderPi,
          ugxAmount: orderUgx,
        };
      });

    return NextResponse.json({
      totalSalesPi,
      totalSalesUgx,
      deliveredSalesPi,
      deliveredSalesUgx,
      pendingSalesPi,
      pendingSalesUgx,
      sellerEarningsPi,
      sellerEarningsUgx,
      totalOrders: orders.length,
      deliveredOrders,
      pendingOrders,
      recentEarnings,
    });
  } catch (error) {
    console.error("Seller Earnings API Error:", error);

    return NextResponse.json(
      { message: "Unable to load seller earnings." },
      { status: 500 }
    );
  }
}
