
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/admin-auth";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

function getIpAddress(request: NextRequest) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    null
  );
}

// GET: Only active administrators can view business records.
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 403 }
      );
    }

    const { id } = await context.params;

    const business = await prisma.business.findUnique({
      where: { id },
    });

    if (!business) {
      return NextResponse.json(
        { message: "Business not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(business);
  } catch (error) {
    console.error("GET Business Error:", error);

    return NextResponse.json(
      { message: "Unable to load business." },
      { status: 500 }
    );
  }
}

// PUT: Administrators can update business details,
// but cannot change verification or activation status here.
export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 }
      );
    }

    const {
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
      typeof name !== "string" ||
      !name.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof phone !== "string" ||
      !phone.trim()
    ) {
      return NextResponse.json(
        {
          message:
            "Business name, category and phone are required.",
        },
        { status: 400 }
      );
    }

    const existingBusiness = await prisma.business.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingBusiness) {
      return NextResponse.json(
        { message: "Business not found." },
        { status: 404 }
      );
    }

    const updatedBusiness = await prisma.$transaction(
      async (tx) => {
        const business = await tx.business.update({
          where: { id },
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
          },
        });

        await tx.adminAuditLog.create({
          data: {
            adminId: admin.id,
            action: "UPDATE_BUSINESS",
            entityType: "BUSINESS",
            entityId: id,
            description:
              `Administrator updated business details for ${business.name}.`,
            ipAddress: getIpAddress(request),
          },
        });

        return business;
      }
    );

    return NextResponse.json({
      message: "Business updated successfully.",
      business: updatedBusiness,
    });
  } catch (error) {
    console.error("PUT Business Error:", error);

    return NextResponse.json(
      { message: "Unable to update business." },
      { status: 500 }
    );
  }
}

// DELETE: Only SUPER_ADMIN can delete a business.
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 403 }
      );
    }

    if (admin.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        {
          message:
            "Only SUPER_ADMIN can delete business records.",
        },
        { status: 403 }
      );
    }

    const { id } = await context.params;

    const existingBusiness = await prisma.business.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!existingBusiness) {
      return NextResponse.json(
        { message: "Business not found." },
        { status: 404 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.business.delete({
        where: { id },
      });

      await tx.adminAuditLog.create({
        data: {
          adminId: admin.id,
          action: "DELETE_BUSINESS",
          entityType: "BUSINESS",
          entityId: id,
          description:
            `SUPER_ADMIN deleted business ${existingBusiness.name}.`,
          ipAddress: getIpAddress(request),
        },
      });
    });

    return NextResponse.json({
      message: "Business deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE Business Error:", error);

    return NextResponse.json(
      {
        message:
          "Unable to delete business. It may have related records that must be handled first.",
      },
      { status: 500 }
    );
  }
}


// PATCH: SUPER_ADMIN controls business approval and status.
export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await getAdminUser();

    if (!admin || admin.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        {
          message: "Only SUPER_ADMIN can manage business approval.",
        },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    const allowedStatuses = [
      "PENDING",
      "ACTIVE",
      "SUSPENDED",
      "CLOSED",
    ] as const;

    type BusinessStatusValue =
      (typeof allowedStatuses)[number];

    let newStatus: BusinessStatusValue;

    // Support the existing Verify button.
    if (typeof body.verified === "boolean") {
      newStatus = body.verified ? "ACTIVE" : "PENDING";
    } else if (
      typeof body.status === "string" &&
      allowedStatuses.includes(body.status as BusinessStatusValue)
    ) {
      newStatus = body.status as BusinessStatusValue;
    } else {
      return NextResponse.json(
        {
          message:
            "Provide a valid business status or verification value.",
        },
        { status: 400 }
      );
    }

    const existingBusiness = await prisma.business.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        status: true,
        verified: true,
        active: true,
      },
    });

    if (!existingBusiness) {
      return NextResponse.json(
        { message: "Business not found." },
        { status: 404 }
      );
    }

    const verified =
      newStatus === "ACTIVE"
        ? true
        : newStatus === "PENDING"
          ? false
          : existingBusiness.verified;

    const active = newStatus === "ACTIVE";

    const action =
  newStatus === "ACTIVE"
    ? existingBusiness.status === "SUSPENDED" ||
      existingBusiness.status === "CLOSED"
      ? "REACTIVATE_BUSINESS"
      : "APPROVE_BUSINESS"
    : newStatus === "SUSPENDED"
      ? "SUSPEND_BUSINESS"
      : newStatus === "CLOSED"
        ? "CLOSE_BUSINESS"
        : existingBusiness.verified
          ? "REMOVE_BUSINESS_VERIFICATION"
          : "SET_BUSINESS_PENDING";
    const business = await prisma.$transaction(
      async (tx) => {
        const updatedBusiness = await tx.business.update({
          where: { id },
          data: {
            status: newStatus,
            verified,
            active,
          },
        });

        await tx.adminAuditLog.create({
          data: {
            adminId: admin.id,
            action,
            entityType: "BUSINESS",
            entityId: id,
            description:
              `SUPER_ADMIN changed business ${existingBusiness.name} ` +
              `from ${existingBusiness.status} to ${newStatus}.`,
            metadata: {
              previousStatus: existingBusiness.status,
              newStatus,
              previousVerification: existingBusiness.verified,
              newVerification: verified,
              previousActive: existingBusiness.active,
              newActive: active,
            },
            ipAddress: getIpAddress(request) ?? undefined,
          },
        });

        return updatedBusiness;
      },
      {
        maxWait: 10000,
        timeout: 30000,
      }
    );

    return NextResponse.json({
      message: `Business status successfully changed to ${newStatus}.`,
      business,
    });
  } catch (error) {
    console.error("PATCH Business Status Error:", error);

    return NextResponse.json(
      {
        message: "Unable to update business status.",
      },
      { status: 500 }
    );
  }
}
