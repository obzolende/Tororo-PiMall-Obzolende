import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    const business = await prisma.business.findUnique({
      where: {
        id,
      },
    });

    if (!business) {
      return NextResponse.json(
        {
          message: "Business not found.",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(business);
  } catch (error) {
    console.error("GET Business Error:", error);

    return NextResponse.json(
      {
        message: "Unable to load business.",
      },
      {
        status: 500,
      }
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    const body = await request.json();

    const {
      name,
      description,
      category,
      registrationNo,
      taxId,
      phone,
      email,
      website,
      logo,
      verified,
      active,
    } = body;

    if (!name || !category || !phone) {
      return NextResponse.json(
        {
          message:
            "Business name, category and phone are required.",
        },
        {
          status: 400,
        }
      );
    }
    const business = await prisma.business.update({
      where: {
        id,
      },
      data: {
        name,
        description: description || null,
        category,
        registrationNo: registrationNo || null,
        taxId: taxId || null,
        phone,
        email: email || null,
        website: website || null,
        logo: logo || null,
        verified: verified ?? false,
        active: active ?? true,
      },
    });

    return NextResponse.json(business);
  } catch (error) {
    console.error("PUT Business Error:", error);

    return NextResponse.json(
      {
        message: "Unable to update business.",
      },
      {
        status: 500,
      }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    await prisma.business.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      message: "Business deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE Business Error:", error);

    return NextResponse.json(
      {
        message: "Unable to delete business.",
      },
      {
        status: 500,
      }
    );
  }
}
export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    const body = await request.json();

    const verified = body.verified === true;

    const business = await prisma.business.update({
      where: {
        id,
      },
      data: {
        verified,
        status: verified ? "ACTIVE" : "PENDING",
      },
    });

    return NextResponse.json({
      message: verified
        ? "Business verified successfully."
        : "Business verification removed.",
      business,
    });
  } catch (error) {
    console.error("PATCH Business Verification Error:", error);

    return NextResponse.json(
      {
        message: "Unable to update business verification.",
      },
      {
        status: 500,
      }
    );
  }
}