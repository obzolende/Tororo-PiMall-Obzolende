import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const product = await prisma.product.findUnique({
      where: {
        id,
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
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!product || !product.active) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 }
      );
    }

    const reviewCount = product.reviews.length;

    const averageRating =
      reviewCount > 0
        ? product.reviews.reduce(
            (total, review) => total + review.rating,
            0
          ) / reviewCount
        : 0;

    return NextResponse.json({
      ...product,
      reviewCount,
      averageRating,
    });
  } catch (error) {
    console.error("Product Details API Error:", error);

    return NextResponse.json(
      {
        message: "Unable to load product.",
      },
      {
        status: 500,
      }
    );
  }
}