import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET ALL PRODUCTS
export async function GET() {
  try {
    const products = await prisma.product.findMany({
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
    console.error("Get Products Error:", error);

    return NextResponse.json(
      {
        error: "Failed to load products",
      },
      {
        status: 500,
      }
    );
  }
}

// CREATE PRODUCT
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      name,
      description,
      sku,
      price,
      piPrice,
      quantity,
      image,
      featured,
      active,
      businessId,
      categoryId,
    } = body;

    if (
      !name ||
      !description ||
      !price ||
      !businessId ||
      !categoryId
    ) {
      return NextResponse.json(
        {
          error: "Please fill in all required fields.",
        },
        {
          status: 400,
        }
      );
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        sku: sku || null,
        price,
        piPrice: piPrice || null,
        quantity: Number(quantity),
        image: image || null,
        featured: Boolean(featured),
        active: Boolean(active),
        businessId,
        categoryId,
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
    console.error("Create Product Error:", error);

    return NextResponse.json(
      {
        error: "Failed to create product",
      },
      {
        status: 500,
      }
    );
  }
}