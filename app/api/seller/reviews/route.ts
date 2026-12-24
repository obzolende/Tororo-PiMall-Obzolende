
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { UserRole, UserStatus } from "@prisma/client";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    const userId = (session?.user as { id?: string } | undefined)?.id;

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        role: true,
        status: true,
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
        { message: "User not found." },
        { status: 404 }
      );
    }

    if (
      user.role !== UserRole.SELLER ||
      user.status !== UserStatus.ACTIVE
    ) {
      return NextResponse.json(
        { message: "Active seller access required." },
        { status: 403 }
      );
    }

    const businessIds = user.businesses.map(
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
            (total, review) => total + review.rating,
            0
          ) / totalReviews
        : 0;

    return NextResponse.json({
      averageRating: Number(averageRating.toFixed(2)),
      totalReviews,
      reviews,
    });
  } catch (error) {
    console.error("Seller Reviews API Error:", error);

    return NextResponse.json(
      { message: "Unable to load seller reviews." },
      { status: 500 }
    );
  }
}
