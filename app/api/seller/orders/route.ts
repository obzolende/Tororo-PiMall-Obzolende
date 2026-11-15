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

    console.log("Temporary owner ID:", ownerId);
    console.log("Business found:", business);

    // If the seller has no business yet, return an empty order list.
    // This prevents the seller dashboard from showing a Next.js 404 page.
    if (!business) {
      return NextResponse.json([]);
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