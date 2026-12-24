
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Get the currently authenticated user.
async function getWishlistUser() {
  const session = await getServerSession(authOptions);

  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      status: true,
    },
  });

  if (!user || user.status !== "ACTIVE") {
    return null;
  }

  return user;
}

// GET: Retrieve the user's wishlist.
export async function GET() {
  try {
    const user = await getWishlistUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please log in to view your wishlist." },
        { status: 401 }
      );
    }

    const wishlist = await prisma.wishlist.findMany({
      where: { userId: user.id },
      include: {
        product: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ wishlist });
  } catch (error) {
    console.error("Wishlist GET error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve your wishlist." },
      { status: 500 }
    );
  }
}

// POST: Add a product to the wishlist.
export async function POST(request: NextRequest) {
  try {
    const user = await getWishlistUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please log in to save products." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const productId =
      typeof body.productId === "string" ? body.productId.trim() : "";

    if (!productId) {
      return NextResponse.json(
        { error: "A valid product ID is required." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    const wishlistItem = await prisma.wishlist.upsert({
      where: {
        userId_productId: {
          userId: user.id,
          productId,
        },
      },
      create: {
        userId: user.id,
        productId,
      },
      update: {},
      include: {
        product: true,
      },
    });

    return NextResponse.json({
      message: "Product saved to your wishlist.",
      wishlistItem,
    });
  } catch (error) {
    console.error("Wishlist POST error:", error);

    return NextResponse.json(
      { error: "Unable to save this product." },
      { status: 500 }
    );
  }
}

// DELETE: Remove a product from the wishlist.
export async function DELETE(request: NextRequest) {
  try {
    const user = await getWishlistUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please log in to manage your wishlist." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const productId =
      typeof body.productId === "string" ? body.productId.trim() : "";

    if (!productId) {
      return NextResponse.json(
        { error: "A valid product ID is required." },
        { status: 400 }
      );
    }

    const result = await prisma.wishlist.deleteMany({
      where: {
        userId: user.id,
        productId,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Product was not found in your wishlist." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Product removed from your wishlist.",
    });
  } catch (error) {
    console.error("Wishlist DELETE error:", error);

    return NextResponse.json(
      { error: "Unable to remove this product." },
      { status: 500 }
    );
  }
}
