
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const PI_API_URL = "https://api.minepi.com/v2/me";

export async function POST(request: NextRequest) {
  try {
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

    const body = await request.json();
    const accessToken = body?.accessToken;

    if (
      typeof accessToken !== "string" ||
      !accessToken.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Pi OAuth access token is missing.",
        },
        { status: 400 }
      );
    }

    // Verify the OAuth token directly with Pi.
    const piResponse = await fetch(PI_API_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const piData = await piResponse.json().catch(() => null);

    if (!piResponse.ok) {
      console.error(
        "Pi OAuth verification failed:",
        piResponse.status
      );

      return NextResponse.json(
        {
          success: false,
          message: "Pi could not verify this sign-in. Please try again.",
        },
        { status: 401 }
      );
    }

    const uid = piData?.uid;
    const username = piData?.username;

    const walletAddress =
      typeof piData?.wallet_address === "string" &&
      piData.wallet_address.trim()
        ? piData.wallet_address.trim()
        : null;

    if (!uid || !username) {
      return NextResponse.json(
        {
          success: false,
          message: "Pi did not return a verified user identity.",
        },
        { status: 401 }
      );
    }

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
          message: "Marketplace account was not found.",
        },
        { status: 404 }
      );
    }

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
          message: "This Pi account is already linked to another marketplace account.",
        },
        { status: 409 }
      );
    }

    if (
      marketplaceUser.piUid &&
      marketplaceUser.piUid !== uid
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A different Pi account is already linked to this marketplace account.",
        },
        { status: 409 }
      );
    }

    await prisma.user.update({
      where: {
        id: marketplaceUser.id,
      },
      data: {
        piUid: uid,
      },
    });

    if (walletAddress) {
      await prisma.piWallet.upsert({
        where: {
          userId: marketplaceUser.id,
        },
        create: {
          userId: marketplaceUser.id,
          walletAddress,
          piUsername: username,
          verified: true,
        },
        update: {
          walletAddress,
          piUsername: username,
          verified: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      user: {
        uid,
        username,
        walletAddress,
        walletVerified: Boolean(walletAddress),
      },
    });
  } catch (error: unknown) {
    console.error("Pi OAuth login route error:", error);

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
          message: "This Pi account or wallet address is already linked to another account.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to complete Pi OAuth verification.",
      },
      { status: 500 }
    );
  }
}
