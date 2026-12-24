
import { NextResponse } from "next/server";
import { UserRole, UserStatus } from "@prisma/client";
import { getAdminUser } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { message: "Administrator access required." },
        { status: 403 }
      );
    }

    const sellers = await prisma.user.findMany({
      where: {
        role: UserRole.SELLER,
        status: UserStatus.ACTIVE,
      },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
      },
      orderBy: {
        username: "asc",
      },
    });

    return NextResponse.json(sellers);
  } catch (error) {
    console.error("GET Active Sellers Error:", error);

    return NextResponse.json(
      { message: "Unable to load active sellers." },
      { status: 500 }
    );
  }
}
