
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { OrderStatus, UserRole, UserStatus } from "@prisma/client";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getActiveSeller() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      status: true,
      businesses: {
        select: { id: true },
      },
    },
  });

  if (
    !user ||
    user.role !== UserRole.SELLER ||
    user.status !== UserStatus.ACTIVE
  ) {
    return null;
  }

  return user;
}

export async function GET() {
  try {
    const user = await getActiveSeller();

    if (!user) {
      return NextResponse.json(
        { message: "Active seller access required." },
        { status: 403 }
      );
    }

    const businessIds = user.businesses.map(
      (business) => business.id
    );

    if (businessIds.length === 0) {
      return NextResponse.json([]);
    }

    const orders = await prisma.order.findMany({
      where: {
        items: {
          some: {
            product: {
              businessId: { in: businessIds },
            },
          },
          every: {
            product: {
              businessId: { in: businessIds },
            },
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                piPrice: true,
                image: true,
              },
            },
          },
        },
        escrows: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Seller Orders GET Error:", error);

    return NextResponse.json(
      { message: "Failed to load seller orders." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getActiveSeller();

    if (!user) {
      return NextResponse.json(
        { message: "Active seller access required." },
        { status: 403 }
      );
    }

    const businessIds = user.businesses.map(
      (business) => business.id
    );

    if (businessIds.length === 0) {
      return NextResponse.json(
        { message: "No seller business found." },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);

    if (
      !body ||
      typeof body.orderId !== "string" ||
      !body.orderId.trim() ||
      typeof body.status !== "string"
    ) {
      return NextResponse.json(
        { message: "A valid order ID and status are required." },
        { status: 400 }
      );
    }

    const allowedTransitions: Partial<
      Record<OrderStatus, OrderStatus[]>
    > = {
      [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING],
      [OrderStatus.PROCESSING]: [OrderStatus.SHIPPED],
      [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
    };

    const newStatus = body.status as OrderStatus;

    if (!Object.values(OrderStatus).includes(newStatus)) {
      return NextResponse.json(
        { message: "Invalid order status." },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingOrder = await tx.order.findFirst({
        where: {
          id: body.orderId.trim(),
          items: {
            some: {
              product: {
                businessId: { in: businessIds },
              },
            },
            every: {
              product: {
                businessId: { in: businessIds },
              },
            },
          },
        },
        select: {
          id: true,
          status: true,
        },
      });

      if (!existingOrder) {
        throw new Error("ORDER_NOT_FOUND");
      }

      const permittedStatuses =
        allowedTransitions[existingOrder.status] || [];

      if (!permittedStatuses.includes(newStatus)) {
        throw new Error("INVALID_STATUS_TRANSITION");
      }

      const updateResult = await tx.order.updateMany({
        where: {
          id: existingOrder.id,
          status: existingOrder.status,
        },
        data: {
          status: newStatus,
        },
      });

      if (updateResult.count !== 1) {
        throw new Error("ORDER_UPDATE_CONFLICT");
      }

      return tx.order.findUnique({
        where: { id: existingOrder.id },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Order status updated successfully.",
      order: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "ORDER_NOT_FOUND") {
        return NextResponse.json(
          { message: "Order not found or access denied." },
          { status: 404 }
        );
      }

      if (error.message === "INVALID_STATUS_TRANSITION") {
        return NextResponse.json(
          { message: "This order status transition is not permitted." },
          { status: 400 }
        );
      }

      if (error.message === "ORDER_UPDATE_CONFLICT") {
        return NextResponse.json(
          { message: "The order changed. Refresh and try again." },
          { status: 409 }
        );
      }
    }

    console.error("Seller Orders PATCH Error:", error);

    return NextResponse.json(
      { message: "Failed to update seller order." },
      { status: 500 }
    );
  }
}
