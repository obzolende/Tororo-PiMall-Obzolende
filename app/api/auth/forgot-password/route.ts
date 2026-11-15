import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

const RESET_TOKEN_EXPIRY_HOURS = 1;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: "Email address is required.",
        },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        email,
      },
      select: {
        id: true,
        email: true,
      },
    });

    /*
     * Do not reveal whether the email exists.
     */
    if (!user) {
      return NextResponse.json({
        success: true,
        message:
          "If an account exists with that email, reset instructions have been sent.",
      });
    }

    /*
     * Remove any previous reset tokens for this user.
     */
    await prisma.passwordResetToken.deleteMany({
      where: {
        userId: user.id,
      },
    });

    /*
     * Generate a cryptographically secure random token.
     * Only the hashed version is stored in the database.
     */
    const rawToken = crypto.randomBytes(32).toString("hex");

    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const expiresAt = new Date(
      Date.now() +
        RESET_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000
    );

    await prisma.passwordResetToken.create({
      data: {
        token: tokenHash,
        userId: user.id,
        expiresAt,
      },
    });

    const baseUrl =
      process.env.NEXTAUTH_URL ||
      "http://localhost:3000";

    const resetUrl =
      `${baseUrl}/reset-password?token=${rawToken}`;

    /*
     * DEVELOPMENT ONLY:
     * We return the reset URL so we can test the complete
     * password-reset flow before connecting an email provider.
     *
     * Never expose the raw reset token in production responses.
     */
    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json({
        success: true,
        message:
          "Password reset token created for development testing.",
        resetUrl,
        expiresAt,
      });
    }

    /*
     * Production will use the email service we add next.
     */
    return NextResponse.json({
      success: true,
      message:
        "If an account exists with that email, reset instructions have been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to process password reset request.",
      },
      { status: 500 }
    );
  }
}