
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
      include: {
        wallet: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    const wallet = user.wallet;

    return NextResponse.json({
      success: true,
      wallet: wallet
        ? {
            id: wallet.id,
            walletAddress: wallet.walletAddress,
            piUsername: wallet.piUsername,
            balance: Number(wallet.balance),
            verified: wallet.verified,
            createdAt: wallet.createdAt,
            updatedAt: wallet.updatedAt,
          }
        : null,
    });
  } catch (error) {
    console.error("Wallet API error:", error);

    return NextResponse.json(
      { message: "Unable to load wallet information." },
      { status: 500 }
    );
  }
}
