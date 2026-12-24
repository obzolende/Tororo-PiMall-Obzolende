
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
      include: {
        wallet: true,
        orders: true,
        wishlists: true,
        notifications: true,
        businesses: true,
        reviews: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    // Count orders that have progressed beyond pending.
    const paidStatuses = [
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
    ];

    const eligibleOrders = user.orders.filter((order) =>
      paidStatuses.includes(order.status)
    );

    // Add the Pi value of eligible orders.
    const totalSpentPi = eligibleOrders.reduce(
      (total, order) => total + Number(order.totalPi),
      0
    );

    return NextResponse.json({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,

      statistics: {
        walletBalance: user.wallet?.balance ?? 0,
        totalOrders: user.orders.length,
        totalSpentPi,
        wishlistItems: user.wishlists.length,
        notifications: user.notifications.length,
        businesses: user.businesses.length,
        reviews: user.reviews.length,
      },
    });
  } catch (error) {
    console.error("Buyer dashboard error:", error);

    return NextResponse.json(
      { message: "Internal server error." },
      { status: 500 }
    );
  }
}
