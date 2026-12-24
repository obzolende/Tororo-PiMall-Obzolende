
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { UserRole, UserStatus, BusinessStatus } from "@prisma/client";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    // 1. Verify the authenticated account.
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string } | undefined)?.id;

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in again." },
        { status: 401 }
      );
    }

    // 2. Confirm the account is an active seller.
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
        status: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User account not found." },
        { status: 404 }
      );
    }

    if (
      user.role !== UserRole.SELLER ||
      user.status !== UserStatus.ACTIVE
    ) {
      return NextResponse.json(
        { message: "An active seller account is required." },
        { status: 403 }
      );
    }

    // 3. Find an approved business belonging to this seller.
    const business = await prisma.business.findFirst({
      where: {
        ownerId: user.id,
        status: BusinessStatus.ACTIVE,
        active: true,
        verified: true,
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    if (!business) {
      return NextResponse.json(
        {
          message:
            "No approved and active business was found for your seller account. Please contact the administrator.",
        },
        { status: 400 }
      );
    }

    // 4. Read product information.
    const body = await request.json();

    const {
      name,
      description,
      categoryId,
      price,
      piPrice,
      quantity,
      sku,
      image,
      featured,
    } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof categoryId !== "string" ||
      !categoryId.trim()
    ) {
      return NextResponse.json(
        { message: "Name, description, and category are required." },
        { status: 400 }
      );
    }

    // 5. Validate UGX price.
    const parsedPrice = Number(price);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return NextResponse.json(
        { message: "Enter a valid price greater than zero." },
        { status: 400 }
      );
    }

    // 6. Validate quantity.
    const parsedQuantity = Number(quantity);

    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 0
    ) {
      return NextResponse.json(
        { message: "Quantity must be a non-negative whole number." },
        { status: 400 }
      );
    }

    // 7. Validate optional Pi price.
    const parsedPiPrice =
      piPrice === "" || piPrice === null || piPrice === undefined
        ? null
        : Number(piPrice);

    if (
      parsedPiPrice !== null &&
      (!Number.isFinite(parsedPiPrice) || parsedPiPrice <= 0)
    ) {
      return NextResponse.json(
        { message: "Pi price must be greater than zero or left empty." },
        { status: 400 }
      );
    }

    // 8. Confirm category is active.
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        active: true,
      },
    });

    if (!category) {
      return NextResponse.json(
        { message: "Selected category is unavailable." },
        { status: 400 }
      );
    }

    // 9. Create product under the verified seller business.
    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        description: description.trim(),
        categoryId,
        price: parsedPrice,
        piPrice: parsedPiPrice,
        quantity: parsedQuantity,
        sku:
          typeof sku === "string" && sku.trim()
            ? sku.trim()
            : null,
        image:
          typeof image === "string" && image.trim()
            ? image.trim()
            : null,
        featured: featured === true,
        businessId: business.id,
      },
      include: {
        business: {
          select: { id: true, name: true },
        },
        category: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Seller Product Creation Error:", error);

    return NextResponse.json(
      { message: "Unable to create product." },
      { status: 500 }
    );
  }
}
