
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { UserRole, UserStatus } from "@prisma/client";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    const userId = (session?.user as { id?: string } | undefined)?.id;

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        role: true,
        status: true,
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

    if (
      user.role !== UserRole.SELLER ||
      user.status !== UserStatus.ACTIVE
    ) {
      return NextResponse.json(
        { message: "Active seller access required." },
        { status: 403 }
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
