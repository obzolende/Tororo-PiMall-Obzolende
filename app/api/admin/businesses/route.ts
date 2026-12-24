
import { NextRequest, NextResponse } from "next/server";
import { UserRole, UserStatus } from "@prisma/client";
import { getAdminUser } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function getIpAddress(request: NextRequest) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    null
  );
}

export async function GET() {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { message: "Administrator access required." },
        { status: 403 }
      );
    }

    const businesses = await prisma.business.findMany({
      include: {
        owner: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(businesses);
  } catch (error) {
    console.error("GET Businesses Error:", error);

    return NextResponse.json(
      { message: "Unable to load businesses." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { message: "Administrator access required." },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 }
      );
    }

    const {
      sellerId,
      name,
      description,
      category,
      registrationNo,
      taxId,
      phone,
      email,
      website,
      logo,
    } = body;

    if (
      typeof sellerId !== "string" ||
      !sellerId.trim()
    ) {
      return NextResponse.json(
        { message: "Please select a seller account." },
        { status: 400 }
      );
    }

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof phone !== "string" ||
      !phone.trim()
    ) {
      return NextResponse.json(
        {
          message: "Business name, category and phone are required.",
        },
        { status: 400 }
      );
    }

    const seller = await prisma.user.findUnique({
      where: {
        id: sellerId.trim(),
      },
      select: {
        id: true,
        username: true,
        role: true,
        status: true,
      },
    });

    if (
      !seller ||
      seller.role !== UserRole.SELLER ||
      seller.status !== UserStatus.ACTIVE
    ) {
      return NextResponse.json(
        {
          message:
            "The selected account is not an active seller. Please select an active seller account.",
        },
        { status: 400 }
      );
    }

    const business = await prisma.$transaction(async (tx) => {
      const createdBusiness = await tx.business.create({
        data: {
          name: name.trim(),
          description:
            typeof description === "string"
              ? description.trim() || null
              : null,
          category: category.trim(),
          registrationNo:
            typeof registrationNo === "string"
              ? registrationNo.trim() || null
              : null,
          taxId:
            typeof taxId === "string"
              ? taxId.trim() || null
              : null,
          phone: phone.trim(),
          email:
            typeof email === "string"
              ? email.trim() || null
              : null,
          website:
            typeof website === "string"
              ? website.trim() || null
              : null,
          logo:
            typeof logo === "string"
              ? logo.trim() || null
              : null,

          verified: false,
          active: false,
          status: "PENDING",

          ownerId: seller.id,
        },
      });

      await tx.adminAuditLog.create({
        data: {
          adminId: admin.id,
          action: "CREATE_BUSINESS",
          entityType: "BUSINESS",
          entityId: createdBusiness.id,
          description:
            `Administrator registered business ${createdBusiness.name} for seller ${seller.username}.`,
          metadata: {
            businessName: createdBusiness.name,
            sellerId: seller.id,
            sellerUsername: seller.username,
            initialStatus: "PENDING",
          },
          ipAddress: getIpAddress(request) ?? undefined,
        },
      });

     return createdBusiness;
}, {
  maxWait: 10000,
  timeout: 30000,
});
    return NextResponse.json(
      {
        message: "Business registered successfully and submitted for review.",
        business,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST Business Error:", error);

    return NextResponse.json(
      { message: "Unable to create business." },
      { status: 500 }
    );
  }
}
