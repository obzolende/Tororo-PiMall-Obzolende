
import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const sellers = await prisma.user.findMany({
      where: { role: UserRole.SELLER },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      sellers,
      adminRole: admin.role,
    });
  } catch (error) {
    console.error("Admin Sellers GET Error:", error);

    return NextResponse.json(
      { message: "Unable to load sellers." },
      { status: 500 }
    );
  }
}
