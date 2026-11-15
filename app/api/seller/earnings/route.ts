import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
      include: {
        businesses: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          message: "User not found.",
        },
        {
          status: 404,
        }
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
        status: string;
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

      if (item.order.status === "DELIVERED") {
        deliveredSalesPi += piValue;
        deliveredSalesUgx += ugxValue;
      }

      if (
        item.order.status === "PENDING" ||
        item.order.status === "CONFIRMED" ||
        item.order.status === "PROCESSING" ||
        item.order.status === "SHIPPED"
      ) {
        pendingSalesPi += piValue;
        pendingSalesUgx += ugxValue;
      }

      orderMap.set(item.order.id, item.order);
    }

    const orders = Array.from(orderMap.values());

    const deliveredOrders = orders.filter(
      (order) => order.status === "DELIVERED"
    ).length;

    const pendingOrders = orders.filter(
      (order) =>
        order.status === "PENDING" ||
        order.status === "CONFIRMED" ||
        order.status === "PROCESSING" ||
        order.status === "SHIPPED"
    ).length;

    /*
     * Seller earnings currently equal delivered sales.
     *
     * Platform commission will be introduced later
     * through the settlement/commission system.
     */
    const sellerEarningsPi = deliveredSalesPi;
    const sellerEarningsUgx = deliveredSalesUgx;

    const recentEarnings = orders
      .slice(0, 10)
      .map((order) => {
        const orderItemsForOrder =
          orderItems.filter(
            (item) => item.order.id === order.id
          );

        let orderPi = 0;
        let orderUgx = 0;

        for (const item of orderItemsForOrder) {
          orderPi +=
            item.unitPiPrice != null
              ? Number(item.unitPiPrice) *
                item.quantity
              : 0;

          orderUgx +=
            item.unitPrice != null
              ? Number(item.unitPrice) *
                item.quantity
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
    console.error(
      "Seller Earnings API Error:",
      error
    );

    return NextResponse.json(
      {
        message: "Unable to load seller earnings.",
      },
      {
        status: 500,
      }
    );
  }
}