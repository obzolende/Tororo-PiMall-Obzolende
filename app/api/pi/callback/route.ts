
import { NextRequest, NextResponse } from "next/server";

export async function POST(_request: NextRequest) {
  return NextResponse.json(
    {
      success: false,
      message:
        "This callback is retired. Use the verified Pi payment completion endpoint.",
    },
    { status: 410 }
  );
}
