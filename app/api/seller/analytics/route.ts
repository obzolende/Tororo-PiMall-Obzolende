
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
        totalOrders: 0,
        completedOrders: 0,
        totalPiSales: 0,
        totalUgxSales: 0,
        confirmedSales: 0,
        processingSales: 0,
        shippedSales: 0,
        deliveredSales: 0,
        recentOrders: [],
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

    const orderMap = new Map<
      string,
      {
        id: string;
        orderNumber: string;
        status: OrderStatus;
        createdAt: Date;
      }
    >();

    let totalPiSales = 0;
    let totalUgxSales = 0;

    for (const item of orderItems) {
      const quantity = item.quantity;

      if (item.unitPiPrice != null) {
        totalPiSales +=
          Number(item.unitPiPrice) * quantity;
      }

      if (item.unitPrice != null) {
        totalUgxSales +=
          Number(item.unitPrice) * quantity;
      }

      orderMap.set(item.order.id, item.order);
    }

    const orders = Array.from(orderMap.values());

    const totalOrders = orders.length;

    const completedOrders = orders.filter(
      (order) => order.status === OrderStatus.DELIVERED
    ).length;

    const confirmedOrders = orders.filter(
      (order) => order.status === OrderStatus.CONFIRMED
    );

    const processingOrders = orders.filter(
      (order) => order.status === OrderStatus.PROCESSING
    );

    const shippedOrders = orders.filter(
      (order) => order.status === OrderStatus.SHIPPED
    );

    const deliveredOrders = orders.filter(
      (order) => order.status === OrderStatus.DELIVERED
    );

    function calculatePiSales(
      selectedOrders: { id: string }[]
    ) {
      const selectedIds = new Set(
        selectedOrders.map((order) => order.id)
      );

      return orderItems
        .filter((item) =>
          selectedIds.has(item.order.id)
        )
        .reduce((total, item) => {
          if (item.unitPiPrice == null) {
            return total;
          }

          return (
            total +
            Number(item.unitPiPrice) * item.quantity
          );
        }, 0);
    }

    const confirmedSales =
      calculatePiSales(confirmedOrders);

    const processingSales =
      calculatePiSales(processingOrders);

    const shippedSales =
      calculatePiSales(shippedOrders);

    const deliveredSales =
      calculatePiSales(deliveredOrders);

    const recentOrders = orders
      .slice(0, 10)
      .map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        createdAt: order.createdAt,
      }));

    return NextResponse.json({
      totalOrders,
      completedOrders,
      totalPiSales,
      totalUgxSales,
      confirmedSales,
      processingSales,
      shippedSales,
      deliveredSales,
      recentOrders,
    });
  } catch (error) {
    console.error("Seller Analytics API Error:", error);

    return NextResponse.json(
      { message: "Unable to load seller analytics." },
      { status: 500 }
    );
  }
}
