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

    const businesses = await prisma.business.findMany({
      where: {
        ownerId: user.id,
      },
      select: {
        id: true,
        name: true,
      },
    });

    const businessIds = businesses.map(
      (business) => business.id
    );

    if (businessIds.length === 0) {
      return NextResponse.json({
        averageRating: 0,
        totalReviews: 0,
        reviews: [],
      });
    }

    const reviews = await prisma.review.findMany({
      where: {
        product: {
          businessId: {
            in: businessIds,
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
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        product: {
          select: {
            id: true,
            name: true,
            businessId: true,
          },
        },
      },
    });

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews > 0
        ? reviews.reduce(
            (total, review) =>
              total + review.rating,
            0
          ) / totalReviews
        : 0;

    return NextResponse.json({
      averageRating: Number(
        averageRating.toFixed(2)
      ),
      totalReviews,
      reviews,
    });
  } catch (error) {
    console.error(
      "Seller Reviews API Error:",
      error
    );

    return NextResponse.json(
      {
        message: "Unable to load seller reviews.",
      },
      {
        status: 500,
      }
    );
  }
}