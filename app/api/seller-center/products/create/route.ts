import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    console.log("Request Body:", body);

    const {
  name,
  description,
  categoryId,
  price,
  piPrice,
  quantity,
} = body;

    const user = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
      include: {
        businesses: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    if (user.businesses.length === 0) {
      return NextResponse.json(
        { message: "Please register a business first." },
        { status: 400 }
      );
    }

    const business = user.businesses[0];

    const product = await prisma.product.create({
      data: {
  name,
  description,
  categoryId,
  price: Number(price),
  piPrice: Number(piPrice),
  quantity: Number(quantity),
  businessId: business.id,
},
    });

    return NextResponse.json(product);

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Internal server error.",
      },
      {
        status: 500,
      }
    );
  }
}