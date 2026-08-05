import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET ONE PRODUCT
export async function GET(
  request: NextRequest,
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
      },
    });

    if (!product) {
      return NextResponse.json(
        {
          error: "Product not found",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("Get Product Error:", error);

    return NextResponse.json(
      {
        error: "Failed to load product",
      },
      {
        status: 500,
      }
    );
  }
}

// UPDATE PRODUCT
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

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

    const product = await prisma.product.update({
      where: {
        id,
      },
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

    return NextResponse.json(product);
  } catch (error) {
    console.error("Update Product Error:", error);

    return NextResponse.json(
      {
        error: "Failed to update product",
      },
      {
        status: 500,
      }
    );
  }
}

// DELETE PRODUCT
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
        await prisma.product.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete Product Error:", error);

    return NextResponse.json(
      {
        error: "Failed to delete product",
      },
      {
        status: 500,
      }
    );
  }
}