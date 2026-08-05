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
        businesses: {
          include: {
            products: true,
          },
        },
        orders: true,
        reviews: true,
        notifications: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    const totalProducts = user.businesses.reduce(
      (count, business) => count + business.products.length,
      0
    );
    const statistics = {
  businesses: user.businesses.length,
  products: totalProducts,
  orders: user.orders.length,
  walletBalance: Number(user.wallet?.balance ?? 0),
  reviews: user.reviews.length,
  notifications: user.notifications.length,
};

return NextResponse.json(statistics);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Internal server error.",
      },
      {
        status: 500,
      }
    );
  }
}