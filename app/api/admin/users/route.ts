
import { NextRequest, NextResponse } from "next/server";
import { UserRole, UserStatus } from "@prisma/client";
import { getAdminUser } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const validRoles = Object.values(UserRole);
const validStatuses = Object.values(UserStatus);

export async function PATCH(request: NextRequest) {
  try {
    // Verify administrator access.
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    // Read and validate request data.
    const body = await request.json().catch(() => null);

    if (
      !body ||
      typeof body.userId !== "string" ||
      !body.userId.trim()
    ) {
      return NextResponse.json(
        { error: "A valid userId is required." },
        { status: 400 }
      );
    }

    const hasRole = body.role !== undefined;
    const hasStatus = body.status !== undefined;

    if (hasRole === hasStatus) {
      return NextResponse.json(
        { error: "Provide exactly one field: role or status." },
        { status: 400 }
      );
    }

    const userId = body.userId.trim();

    if (userId === admin.id) {
      return NextResponse.json(
        { error: "You cannot modify your own account." },
        { status: 403 }
      );
    }

    // Retrieve the target account.
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        role: true,
        status: true,
      },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "User account not found." },
        { status: 404 }
      );
    }

    // Protect SUPER_ADMIN accounts.
if (targetUser.role === UserRole.SUPER_ADMIN) {
  return NextResponse.json(
    { error: "SUPER_ADMIN accounts cannot be modified through this API." },
    { status: 403 }
  );
}

// Only SUPER_ADMIN may manage ADMIN accounts.
if (
  targetUser.role === UserRole.ADMIN &&
  admin.role !== UserRole.SUPER_ADMIN
) {
  return NextResponse.json(
    { error: "Only SUPER_ADMIN can manage administrator accounts." },
    { status: 403 }
  );
}

    const isSuperAdmin = admin.role === UserRole.SUPER_ADMIN;

    let action: string;
    let description: string;
    let updateData: {
      role?: UserRole;
      status?: UserStatus;
    };

    if (hasRole) {
      if (!isSuperAdmin) {
        return NextResponse.json(
          { error: "Only SUPER_ADMIN can change user roles." },
          { status: 403 }
        );
      }

      if (
        typeof body.role !== "string" ||
        !validRoles.includes(body.role as UserRole) ||
        body.role === UserRole.SUPER_ADMIN
      ) {
        return NextResponse.json(
          { error: "Invalid or protected user role." },
          { status: 400 }
        );
      }

      const newRole = body.role as UserRole;

      if (newRole === targetUser.role) {
        return NextResponse.json(
          { error: "The user already has this role." },
          { status: 400 }
        );
      }

      updateData = { role: newRole };
      action = "UPDATE_USER_ROLE";
      description =
        `Administrator changed the role of ${targetUser.username} ` +
        `from ${targetUser.role} to ${newRole}.`;
    } else {
      if (
        typeof body.status !== "string" ||
        !validStatuses.includes(body.status as UserStatus)
      ) {
        return NextResponse.json(
          { error: "Invalid account status." },
          { status: 400 }
        );
      }

      const newStatus = body.status as UserStatus;

      if (newStatus === UserStatus.BANNED && !isSuperAdmin) {
        return NextResponse.json(
          { error: "Only SUPER_ADMIN can ban user accounts." },
          { status: 403 }
        );
      }

      if (newStatus === targetUser.status) {
        return NextResponse.json(
          { error: "The user already has this status." },
          { status: 400 }
        );
      }

      updateData = { status: newStatus };

      if (newStatus === UserStatus.ACTIVE) {
        action = "ACTIVATE_USER";
        description =
          `Administrator activated the account of ${targetUser.username}.`;
      } else if (newStatus === UserStatus.SUSPENDED) {
        action = "SUSPEND_USER";
        description =
          `Administrator suspended the account of ${targetUser.username}.`;
      } else if (newStatus === UserStatus.BANNED) {
        action = "BAN_USER";
        description =
          `Administrator banned the account of ${targetUser.username}.`;
      } else {
        action = "UPDATE_USER_STATUS";
        description =
          `Administrator changed the account status of ${targetUser.username} ` +
          `from ${targetUser.status} to ${newStatus}.`;
      }
    }

    // Capture the request IP where available.
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ipAddress =
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      undefined;

    // Update the account and create its audit record atomically.
    const result = await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: updateData,
        select: {
          id: true,
          username: true,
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
          entityId: userId,
          description,
          ipAddress,
          metadata: {
            previousRole: targetUser.role,
            newRole: updatedUser.role,
            previousStatus: targetUser.status,
            newStatus: updatedUser.status,
          },
        },
      });

           return updatedUser;
    }, {
      maxWait: 10000,
      timeout: 20000,
    });

    return NextResponse.json({
      success: true,
      message: "User account updated and audit record created.",
      user: result,
    });
  } catch (error) {
    console.error("Admin user management error:", error);

    return NextResponse.json(
      { error: "Unable to update the user account." },
      { status: 500 }
    );
  }
}
