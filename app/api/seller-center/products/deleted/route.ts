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

          active: false,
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
          updatedAt: "desc",
        },
      });

    return NextResponse.json(products);
  } catch (error) {
    console.error(
      "Deleted Products API Error:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Unable to load deleted products.",
      },
      {
        status: 500,
      }
    );
  }
}