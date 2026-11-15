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
        businesses: {
          select: {
            id: true,
            name: true,
          },
        },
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

    const products =
      await prisma.product.findMany({
        where: {
          businessId: {
            in: businessIds,
          },

          // Only show active products.
          // Soft-deleted products remain in the database
          // but are hidden from the seller's active inventory.
          active: true,
        },

        include: {
          business: {
            select: {
              id: true,
              name: true,
            },
          },

          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },

        orderBy: {
          createdAt: "desc",
        },
      });

    return NextResponse.json(products);
  } catch (error) {
    console.error(
      "Seller Products API Error:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Unable to load seller products.",
      },
      {
        status: 500,
      }
    );
  }
}