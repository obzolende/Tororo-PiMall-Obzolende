import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const OWNER_ID = "cmrjmac3b0000v3qkg7kp471q";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const business = await prisma.business.findFirst({
      where: {
        ownerId: OWNER_ID,
      },
    });

    if (!business) {
      return NextResponse.json(
        {
          message: "Business not found.",
        },
        {
          status: 404,
        }
      );
    }

    const order = await prisma.order.findFirst({
      where: {
        id,
        items: {
          some: {
            product: {
              businessId: business.id,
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
            product: true,
          },
        },
        escrow: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        {
          message: "Order not found.",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(order);

  } catch (error) {
    console.error("Seller Order Details Error:", error);

    return NextResponse.json(
      {
        message: "Failed to load order.",
      },
      {
        status: 500,
      }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const body = await request.json();

    const order = await prisma.order.update({
      where: {
        id,
      },
      data: {
        status: body.status,
      },
    });

    return NextResponse.json(order);

  } catch (error) {
    console.error("Seller Order Update Error:", error);

    return NextResponse.json(
      {
        message: "Failed to update order.",
      },
      {
        status: 500,
      }
    );
  }
}