import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
   // Temporary owner until authentication is completed
const ownerId = "cmrjmac3b0000v3qkg7kp471q";

const business = await prisma.business.findFirst({
  where: {
    ownerId,
  },
});

if (!business) {
  return NextResponse.json(
    { error: "Business not found." },
    { status: 404 }
  );
}

const businessId = business.id;

    const orders = await prisma.order.findMany({
      where: {
        items: {
          some: {
            product: {
              businessId,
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
        escrow: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Seller Orders API Error:", error);

    return NextResponse.json(
      { error: "Failed to load seller orders." },
      { status: 500 }
    );
  }
}