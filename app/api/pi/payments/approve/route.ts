import { NextRequest, NextResponse } from "next/server";

import {
  BACKEND_URLS,
} from "@/lib/system-config";

export async function POST(
  request: NextRequest
) {
  try {
    const body = await request.json();

    const paymentId = body.paymentId;

    if (!paymentId) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    const apiKey =
      process.env.PI_API_KEY;

    if (!apiKey) {
      console.error(
        "PI_API_KEY is not configured."
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Pi payment server configuration is missing.",
        },
        {
          status: 500,
        }
      );
    }

    const response = await fetch(
      BACKEND_URLS.APPROVE_PAYMENT(
        paymentId
      ),
      {
        method: "POST",
        headers: {
          Authorization: `Key ${apiKey}`,
          "Content-Type":
            "application/json",
        },
      }
    );

    const data =
      await response.json().catch(
        () => null
      );

    if (!response.ok) {
      console.error(
        "Pi approval failed:",
        response.status,
        data
      );

      return NextResponse.json(
        {
          success: false,
          message:
            data?.message ||
            "Pi payment approval failed.",
          data,
        },
        {
          status: response.status,
        }
      );
    }

    return NextResponse.json({
      success: true,
      payment: data,
    });
  } catch (error) {
    console.error(
      "Pi Approval Route Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to approve Pi payment.",
      },
      {
        status: 500,
      }
    );
  }
}