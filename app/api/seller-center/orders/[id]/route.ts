
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";
interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

const allowedStatuses = [
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

// GET: Retrieve details of an order belonging to the seller.
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    const { id } = await context.params;

    const order = await prisma.order.findFirst({
      where: {
        id,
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
          where: {
            product: {
              business: {
                ownerId: user.id,
              },
            },
          },
          include: {
            product: {
              include: {
                business: {
                  select: {
                    id: true,
                    name: true,
                    phone: true,
                    email: true,
                    logo: true,
                  },
                },
                category: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
        payments: true,
        escrows: {
          where: {
            sellerId: user.id,
          },
          include: {
            business: {
              select: {
                id: true,
                name: true,
                phone: true,
                email: true,
                logo: true,
              },
            },
            payment: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        {
          message: "Order not found or does not belong to your business.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ...order,
      buyer: {
        id: order.user.id,
        name:
          `${order.user.firstName || ""} ${order.user.lastName || ""}`.trim() ||
          null,
        email: order.user.email,
        phone: order.user.phone,
      },
    });
  } catch (error) {
    console.error("Seller Order Details Error:", error);

    return NextResponse.json(
      { message: "Unable to load order details." },
      { status: 500 }
    );
  }
}


// PATCH: Safely update seller order status.
export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // 1. Authenticate seller.
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    // 2. Validate request.
    const { id } = await context.params;
    const body = await request.json();
    const status = body.status;

    if (
      typeof status !== "string" ||
      !allowedStatuses.includes(
        status as (typeof allowedStatuses)[number]
      )
    ) {
      return NextResponse.json(
        { message: "Invalid order status." },
        { status: 400 }
      );
    }

    // 3. Find order and verify seller ownership.
    const order = await prisma.order.findFirst({
      where: {
        id,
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
      include: {
        items: {
          include: {
            product: {
              select: {
                businessId: true,
                business: {
                  select: {
                    ownerId: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        {
          message: "Order not found or does not belong to your business.",
        },
        { status: 404 }
      );
    }

    // 4. Do not change a shared order status when
    // multiple businesses are involved.
    const businessIds = [
      ...new Set(
        order.items.map((item) => item.product.businessId)
      ),
    ];

    if (businessIds.length !== 1) {
      return NextResponse.json(
        {
          message:
            "This order contains products from multiple businesses. Seller-specific fulfillment must be implemented before changing its status.",
        },
        { status: 409 }
      );
    }

    const businessId = businessIds[0];

    // 5. Prevent duplicate or backward status changes.
    if (order.status === status) {
      return NextResponse.json(
        { message: "The order already has this status." },
        { status: 400 }
      );
    }

    const allowedTransitions: Record<string, string[]> = {
      PENDING: ["CONFIRMED", "CANCELLED"],
      CONFIRMED: ["PROCESSING"],
      PROCESSING: ["SHIPPED"],
      SHIPPED: ["DELIVERED"],
      DELIVERED: [],
      CANCELLED: [],
    };

    if (
      !allowedTransitions[order.status]?.includes(status)
    ) {
      return NextResponse.json(
        {
          message: `Cannot change order from ${order.status} to ${status}.`,
        },
        { status: 400 }
      );
    }

    // 6. Check payment and escrow before fulfillment.
    if (
      status === "CONFIRMED" ||
      status === "PROCESSING"
    ) {
      const completedPayment = await prisma.payment.findFirst({
        where: {
          orderId: order.id,
          status: "COMPLETED",
          verifiedAt: { not: null },
          completedAt: { not: null },
        },
      });

      if (!completedPayment) {
        return NextResponse.json(
          {
            message:
              "Payment has not been completed and verified. The order cannot be confirmed or processed.",
          },
          { status: 409 }
        );
      }

      const fundedEscrow = await prisma.escrow.findFirst({
        where: {
          orderId: order.id,
          businessId,
          sellerId: user.id,
          status: "FUNDED",
        },
      });

      if (!fundedEscrow) {
        return NextResponse.json(
          {
            message:
              "No funded escrow was found for this business. The order cannot be confirmed or processed.",
          },
          { status: 409 }
        );
      }
    }

    // 7. Cancellation is only allowed before payment completion.
    if (status === "CANCELLED") {
      const completedPayment = await prisma.payment.findFirst({
        where: {
          orderId: order.id,
          status: "COMPLETED",
        },
      });

      if (completedPayment) {
        return NextResponse.json(
          {
            message:
              "This order has a completed payment. Use the refund process instead of cancelling it.",
          },
          { status: 409 }
        );
      }
    }

    // 8. Update order.
    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
        status: status as OrderStatus,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: "Order status updated successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Seller Order Update Error:", error);

    return NextResponse.json(
      { message: "Unable to update order status." },
      { status: 500 }
    );
  }
}
