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

    const user = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }
        const business = await prisma.business.create({
      data: {
        name: body.name,
        description: body.description,
        category: body.category,

        registrationNo: body.registrationNo || null,
        taxId: body.taxId || null,

        phone: body.phone,
        email: body.email || null,
        website: body.website || null,

        ownerId: user.id,

        address: {
          create: {
            country: "Uganda",
            district: body.district,
            city: body.city,
            parish: body.parish || null,
            village: body.village || null,
            street: body.street || null,
          },
        },
      },

      include: {
        address: true,
      },
    });

    return NextResponse.json(
      {
        message: "Business registered successfully.",
        business,
      },
      {
        status: 201,
      }
    );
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
export async function GET() {
  try {
    const businesses = await prisma.business.findMany({
      where: {
        active: true,
        verified: true,
      },
      include: {
        address: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(businesses);
  } catch (error) {
    console.error("Business Directory API Error:", error);

    return NextResponse.json(
      {
        message: "Unable to load businesses.",
      },
      {
        status: 500,
      }
    );
  }
}