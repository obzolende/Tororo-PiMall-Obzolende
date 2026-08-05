import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Temporary business until authentication is connected
    const ownerId = "cmrjmac3b0000v3qkg7kp471q";

    const business = await prisma.business.findFirst({
      where: {
        ownerId,
      },
    });

    if (!business) {
      return NextResponse.json(
        { message: "Business not found." },
        { status: 404 }
      );
    }

    const product = await prisma.product.create({
      data: {
        name: body.name,
        description: body.description,
        price: body.price,
        piPrice: body.piPrice,
        quantity: body.quantity,
        image: body.image || null,
        businessId: business.id,
        categoryId: body.categoryId,
        active: true,
      },
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Failed to create product." },
      { status: 500 }
    );
  }
}