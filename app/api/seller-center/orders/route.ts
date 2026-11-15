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

    const orders = await prisma.order.findMany({
      where: {
        items: {
          some: {
            product: {
              business: {
                ownerId: user.id,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                businessId: true,
              },
            },
          },
        },
      },
    });

    const sellerOrders = orders.map((order) => ({
      ...order,
      buyer: {
        id: order.user.id,
        name:
          `${order.user.firstName || ""} ${order.user.lastName || ""}`.trim() ||
          null,
        email: order.user.email,
      },
    }));

    return NextResponse.json(sellerOrders);
  } catch (error) {
    console.error("Seller Orders API Error:", error);

    return NextResponse.json(
      {
        message: "Unable to load seller orders.",
      },
      {
        status: 500,
      }
    );
  }
}