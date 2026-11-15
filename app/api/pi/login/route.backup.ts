import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const PI_API_URL = "https://api.minepi.com/v2/me";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const accessToken = body?.accessToken;

    if (!accessToken || typeof accessToken !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Pi access token is required.",
        },
        { status: 400 }
      );
    }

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
        "Pi identity verification failed:",
        piResponse.status,
        piData
      );

      return NextResponse.json(
        {
          success: false,
          message: "Pi authentication could not be verified.",
        },
        { status: 401 }
      );
    }

    const uid = piData?.uid;
    const username = piData?.username;

    if (!uid || !username) {
      return NextResponse.json(
        {
          success: false,
          message: "Pi returned incomplete user information.",
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        uid,
        username,
      },
    });
  } catch (error) {
    console.error("Pi login route error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify Pi authentication.",
      },
      { status: 500 }
    );
  }
}