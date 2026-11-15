import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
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

    const body = await request.json();

    const productId = body?.productId;
    const rating = Number(body?.rating);
    const comment =
      typeof body?.comment === "string"
        ? body.comment.trim()
        : null;

    if (!productId) {
      return NextResponse.json(
        {
          message: "Product is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return NextResponse.json(
        {
          message: "Rating must be between 1 and 5.",
        },
        {
          status: 400,
        }
      );
    }

    const product = await prisma.product.findUnique({
      where: {
        id: productId,
      },
      select: {
        id: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        {
          message: "Product not found.",
        },
        {
          status: 404,
        }
      );
    }

    /*
     * A customer can only review a product
     * after purchasing it and receiving it.
     */

    const deliveredOrderItem =
      await prisma.orderItem.findFirst({
        where: {
          productId,
          order: {
            userId: user.id,
            status: "DELIVERED",
          },
        },
        select: {
          id: true,
        },
      });

    if (!deliveredOrderItem) {
      return NextResponse.json(
        {
          message:
            "You can review this product only after your order has been delivered.",
        },
        {
          status: 403,
        }
      );
    }

    const existingReview =
      await prisma.review.findUnique({
        where: {
          userId_productId: {
            userId: user.id,
            productId,
          },
        },
      });

    if (existingReview) {
      return NextResponse.json(
        {
          message:
            "You have already reviewed this product.",
        },
        {
          status: 409,
        }
      );
    }

    const review = await prisma.review.create({
      data: {
        rating,
        comment: comment || null,
        userId: user.id,
        productId,
      },
    });

    return NextResponse.json(
      {
        message: "Review submitted successfully.",
        review,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "Create Review API Error:",
      error
    );

    return NextResponse.json(
      {
        message: "Unable to submit review.",
      },
      {
        status: 500,
      }
    );
  }
}