
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Remove sensitive information before saving audit metadata.
 * Never store passwords, access tokens, API keys or secrets.
 */
function sanitizeMetadata(
  value: unknown,
  depth = 0
): Prisma.InputJsonValue | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (depth > 5) {
    return "[Maximum metadata depth reached]";
  }

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(
      (item) => sanitizeMetadata(item, depth + 1) ?? null
    );
  }

  if (typeof value === "object") {
    const sensitiveKeys = [
      "password",
      "token",
      "accesstoken",
      "refreshtoken",
      "apikey",
      "secret",
      "authorization",
      "cookie",
      "privatekey",
    ];

    const result: Record<string, Prisma.InputJsonValue> = {};

    for (const [key, item] of Object.entries(value)) {
      if (
        sensitiveKeys.some((sensitive) =>
          key.toLowerCase().replace(/[_-]/g, "").includes(sensitive)
        )
      ) {
        continue;
      }

      const safeValue = sanitizeMetadata(item, depth + 1);

      if (safeValue !== undefined) {
        result[key] = safeValue;
      }
    }

    return result;
  }

  return String(value);
}

function safeMetadata(
  metadata?: Record<string, unknown>
): Prisma.InputJsonValue | undefined {
  return sanitizeMetadata(metadata);
}

/**
 * General platform activity.
 */
export async function logActivity(input: {
  userId?: string | null;
  action: string;
  entityType?: string;
  entityId?: string;
  description: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}) {
  return prisma.activityLog.create({
    data: {
      userId: input.userId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      description: input.description,
      metadata: safeMetadata(input.metadata),
      ipAddress: input.ipAddress,
    },
  });
}

/**
 * Privileged administrator activity.
 */
export async function logAdminAction(input: {
  adminId: string;
  action: string;
  entityType: string;
  entityId?: string;
  description: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}) {
  if (!input.adminId) {
    throw new Error("Administrator ID is required for audit logging.");
  }

  return prisma.adminAuditLog.create({
    data: {
      adminId: input.adminId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      description: input.description,
      metadata: safeMetadata(input.metadata),
      ipAddress: input.ipAddress,
    },
  });
}
