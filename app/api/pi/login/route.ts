
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const PI_API_URL = "https://api.minepi.com/v2/me";

export async function POST(request: NextRequest) {
  try {
    // 1. Verify marketplace session.
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        {
          success: false,
          message: "Please log in to your marketplace account first.",
        },
        { status: 401 }
      );
    }

    // 2. Read request body.
    const body = await request.json();

    const accessToken =
      typeof body?.accessToken === "string"
        ? body.accessToken.trim()
        : "";

    const clientWalletAddress =
      typeof body?.walletAddress === "string" &&
      body.walletAddress.trim().length > 0
        ? body.walletAddress.trim()
        : null;

    if (!accessToken) {
      return NextResponse.json(
        {
          success: false,
          message: "Pi access token is required.",
        },
        { status: 400 }
      );
    }

    // 3. Verify Pioneer identity directly with Pi.
    const piResponse = await fetch(PI_API_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!piResponse.ok) {
      console.error(
        "Pi identity verification failed:",
        piResponse.status
      );

      return NextResponse.json(
        {
          success: false,
          message: "Pi authentication could not be verified.",
        },
        { status: 401 }
      );
    }

    const piData: unknown = await piResponse.json();

    if (
      typeof piData !== "object" ||
      piData === null
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid response received from Pi.",
        },
        { status: 401 }
      );
    }

    const piUser = piData as {
      uid?: unknown;
      username?: unknown;
      wallet_address?: unknown;
    };

    const uid =
      typeof piUser.uid === "string"
        ? piUser.uid.trim()
        : "";

    const username =
      typeof piUser.username === "string"
        ? piUser.username.trim()
        : "";

    const serverWalletAddress =
      typeof piUser.wallet_address === "string" &&
      piUser.wallet_address.trim().length > 0
        ? piUser.wallet_address.trim()
        : null;

    if (!uid || !username) {
      return NextResponse.json(
        {
          success: false,
          message: "Pi returned incomplete user information.",
        },
        { status: 401 }
      );
    }

    // Only Pi's verified API address is trusted.
    const walletAddress =
      serverWalletAddress || clientWalletAddress;

    const walletVerified =
      Boolean(serverWalletAddress);

    // 4. Find the authenticated marketplace account.
    const marketplaceUser = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
      select: {
        id: true,
        piUid: true,
      },
    });

    if (!marketplaceUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Marketplace account not found.",
        },
        { status: 404 }
      );
    }

    // 5. Prevent replacing an existing Pi identity.
    if (
      marketplaceUser.piUid &&
      marketplaceUser.piUid !== uid
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This marketplace account is already linked to a different Pi account.",
        },
        { status: 409 }
      );
    }

    // 6. Check whether this Pi UID belongs to another user.
    const linkedPiUser = await prisma.user.findUnique({
      where: {
        piUid: uid,
      },
      select: {
        id: true,
      },
    });

    if (
      linkedPiUser &&
      linkedPiUser.id !== marketplaceUser.id
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This Pi account is already linked to another marketplace account.",
        },
        { status: 409 }
      );
    }

    // 7. Save Pi UID and wallet information.
    await prisma.$transaction(async (tx) => {
      // Persist the verified Pioneer identity.
      await tx.user.update({
        where: {
          id: marketplaceUser.id,
        },
        data: {
          piUid: uid,
        },
      });

      if (!walletAddress) {
        return;
      }

      const existingWallet =
        await tx.piWallet.findUnique({
          where: {
            userId: marketplaceUser.id,
          },
        });

      if (serverWalletAddress) {
        // Pi API supplied a trusted wallet address.
        // Never silently replace a different existing
        // verified wallet.
        if (
          existingWallet?.verified &&
          existingWallet.walletAddress !== serverWalletAddress
        ) {
          throw new Error(
            "Verified wallet address conflict. Manual wallet review is required."
          );
        }

        await tx.piWallet.upsert({
          where: {
            userId: marketplaceUser.id,
          },
          create: {
            userId: marketplaceUser.id,
            walletAddress: serverWalletAddress,
            piUsername: username,
            verified: walletVerified,
          },
          update: {
            walletAddress: serverWalletAddress,
            piUsername: username,
            verified: walletVerified,
          },
        });
      } else if (!existingWallet) {
        // SDK-only address: save as unverified.
        // Never overwrite an existing wallet using
        // an address supplied only by the browser.
        await tx.piWallet.create({
          data: {
            userId: marketplaceUser.id,
            walletAddress,
            piUsername: username,
            verified: false,
          },
        });
      }
    });

    // 8. Successful authentication response.
    console.log("Pi authentication successful:", {
      username,
      walletVerified,
    });

    return NextResponse.json({
      success: true,
      user: {
        uid,
        username,
        walletAddress,
        walletVerified,
      },
    });

  } catch (error: unknown) {
    console.error("Pi login route error:", error);

    const errorCode =
      typeof error === "object" &&
      error !== null &&
      "code" in error
        ? (error as { code?: unknown }).code
        : undefined;

    if (errorCode === "P2002") {
      return NextResponse.json(
        {
          success: false,
          message:
            "This Pi account or wallet address is already linked to another marketplace account.",
        },
        { status: 409 }
      );
    }

    if (
      error instanceof Error &&
      error.message.startsWith("Verified wallet address conflict.")
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Your verified Pi wallet has changed. Please contact support for wallet review.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify Pi authentication.",
      },
      { status: 500 }
    );
  }
}
