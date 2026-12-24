
import { NextRequest, NextResponse } from "next/server";
import { UserRole, UserStatus } from "@prisma/client";
import { getAdminUser } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    const { id } = await context.params;

    if (!id?.trim()) {
      return NextResponse.json(
        { error: "A valid seller ID is required." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);

    if (!body || typeof body.status !== "string") {
      return NextResponse.json(
        { error: "A valid seller status is required." },
        { status: 400 }
      );
    }

    const allowedStatuses: UserStatus[] = [
  UserStatus.ACTIVE,
  UserStatus.SUSPENDED,
  UserStatus.BANNED,
];

    if (!allowedStatuses.includes(body.status as UserStatus)) {
      return NextResponse.json(
        { error: "Invalid seller status." },
        { status: 400 }
      );
    }

    const newStatus = body.status as UserStatus;
    const isSuperAdmin = admin.role === UserRole.SUPER_ADMIN;

    const reason =
      typeof body.reason === "string" ? body.reason.trim() : "";

    if (
      (newStatus === UserStatus.SUSPENDED ||
        newStatus === UserStatus.BANNED) &&
      (reason.length < 10 || reason.length > 500)
    ) {
      return NextResponse.json(
        {
          error:
            "Provide a reason of at least 10 characters and no more than 500 characters.",
        },
        { status: 400 }
      );
    }

    if (newStatus === UserStatus.BANNED && !isSuperAdmin) {
      return NextResponse.json(
        { error: "Only SUPER_ADMIN can ban sellers." },
        { status: 403 }
      );
    }

    const forwardedFor = request.headers.get("x-forwarded-for");
    const ipAddress =
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      undefined;

    const result = await prisma.$transaction(async (tx) => {
      const seller = await tx.user.findUnique({
        where: { id: id.trim() },
        select: {
          id: true,
          username: true,
          role: true,
          status: true,
        },
      });

      if (!seller) {
        throw new Error("SELLER_NOT_FOUND");
      }

      if (seller.role !== UserRole.SELLER) {
        throw new Error("NOT_A_SELLER");
      }

      if (seller.status === newStatus) {
        throw new Error("STATUS_UNCHANGED");
      }

      if (
        seller.status === UserStatus.BANNED &&
        !isSuperAdmin
      ) {
        throw new Error("BANNED_SELLER_PROTECTED");
      }

      if (
        newStatus === UserStatus.ACTIVE &&
        seller.status === UserStatus.BANNED &&
        !isSuperAdmin
      ) {
        throw new Error("ONLY_SUPER_ADMIN_CAN_UNBAN");
      }

      let action: string;

      if (newStatus === UserStatus.ACTIVE) {
        action =
          seller.status === UserStatus.BANNED
            ? "UNBAN_SELLER"
            : seller.status === UserStatus.SUSPENDED
              ? "REACTIVATE_SELLER"
              : "ACTIVATE_SELLER";
      } else if (newStatus === UserStatus.SUSPENDED) {
        action = "SUSPEND_SELLER";
      } else {
        action = "BAN_SELLER";
      }

      const description =
        `Administrator changed seller @${seller.username} ` +
        `from ${seller.status} to ${newStatus}.` +
        (reason ? ` Reason: ${reason}` : "");

      const updatedSeller = await tx.user.update({
        where: { id: seller.id },
        data: { status: newStatus },
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          updatedAt: true,
        },
      });

      await tx.adminAuditLog.create({
        data: {
          adminId: admin.id,
          action,
          entityType: "USER",
          entityId: seller.id,
          description,
          ipAddress,
          metadata: {
            previousStatus: seller.status,
            newStatus,
            reason: reason || null,
          },
        },
      });

      return updatedSeller;
    });

    return NextResponse.json({
      success: true,
      message: "Seller account updated and audit record created.",
      seller: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "SELLER_NOT_FOUND") {
        return NextResponse.json(
          { error: "Seller account not found." },
          { status: 404 }
        );
      }

      if (error.message === "NOT_A_SELLER") {
        return NextResponse.json(
          { error: "This account is not a seller." },
          { status: 403 }
        );
      }

      if (error.message === "STATUS_UNCHANGED") {
        return NextResponse.json(
          { error: "The seller already has this status." },
          { status: 400 }
        );
      }

      if (error.message === "BANNED_SELLER_PROTECTED") {
        return NextResponse.json(
          { error: "Only SUPER_ADMIN can manage a banned seller." },
          { status: 403 }
        );
      }
    }

    console.error("Admin Seller Management Error:", error);

    return NextResponse.json(
      { error: "Unable to update the seller account." },
      { status: 500 }
    );
  }
}
