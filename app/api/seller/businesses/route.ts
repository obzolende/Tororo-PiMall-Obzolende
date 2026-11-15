import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
      select: {
        id: true,
        businesses: {
          where: {
            active: true,
          },
          select: {
            id: true,
            name: true,
            verified: true,
            status: true,
          },
          orderBy: {
            name: "asc",
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(user.businesses);
  } catch (error) {
    console.error("Seller Businesses API Error:", error);

    return NextResponse.json(
      {
        message: "Unable to load your businesses.",
      },
      {
        status: 500,
      }
    );
  }
}