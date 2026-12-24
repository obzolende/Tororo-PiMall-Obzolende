
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import {
  UserRole,
  UserStatus,
  BusinessStatus,
} from "@prisma/client";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getActiveSeller() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      businesses: {
        select: {
          id: true,
          name: true,
          active: true,
          verified: true,
          status: true,
        },
      },
    },
  });

  if (
    !user ||
    user.role !== UserRole.SELLER ||
    user.status !== UserStatus.ACTIVE
  ) {
    return null;
  }

  return user;
}

export async function GET() {
  try {
    const user = await getActiveSeller();

    if (!user) {
      return NextResponse.json(
        { message: "Active seller access required." },
        { status: 403 }
      );
    }

    const businessIds = user.businesses.map(
      (business) => business.id
    );

    const products = await prisma.product.findMany({
      where: {
        businessId: {
          in: businessIds,
        },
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
    console.error("Seller Products GET Error:", error);

    return NextResponse.json(
      { message: "Unable to load seller products." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getActiveSeller();

    if (!user) {
      return NextResponse.json(
        { message: "Active seller access required." },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { message: "Invalid product information." },
        { status: 400 }
      );
    }

    const business = user.businesses.find(
      (item) => item.id === body.businessId
    );

    if (!business) {
      return NextResponse.json(
        { message: "Business not found or does not belong to you." },
        { status: 403 }
      );
    }

    if (
      business.status !== BusinessStatus.ACTIVE ||
      !business.active ||
      !business.verified
    ) {
      return NextResponse.json(
        {
          message:
            "Your business must be approved and active before you can create products.",
        },
        { status: 403 }
      );
    }

    if (
      !body.name ||
      !body.description ||
      !body.categoryId ||
      body.price === undefined
    ) {
      return NextResponse.json(
        {
          message:
            "Product name, description, category and price are required.",
        },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: {
        name: body.name,
        description: body.description,
        sku: body.sku || null,
        price: body.price,
        piPrice:
          body.piPrice !== undefined && body.piPrice !== null
            ? body.piPrice
            : null,
        quantity: body.quantity ?? 0,
        image: body.image || null,
        featured: body.featured ?? false,
        active: body.active ?? true,
        businessId: business.id,
        categoryId: body.categoryId,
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
    });

    return NextResponse.json(product, {
      status: 201,
    });
  } catch (error) {
    console.error("Seller Products POST Error:", error);

    return NextResponse.json(
      { message: "Unable to create product." },
      { status: 500 }
    );
  }
}
