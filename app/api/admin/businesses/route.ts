import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const businesses = await prisma.business.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(businesses);
  } catch (error) {
    console.error("GET Businesses Error:", error);

    return NextResponse.json(
      {
        message: "Unable to load businesses.",
      },
      {
        status: 500,
      }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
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
  status,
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
    await prisma.$queryRaw`SELECT 1`;
console.log("Database connection OK");
        const business = await prisma.business.create({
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
status: status ?? "PENDING",

// Replace this with the authenticated user's ID
ownerId: "cmrjmac3b0000v3qkg7kp471q",
      },
    });

    return NextResponse.json(business, {
      status: 201,
    });
  } catch (error) {
    console.error("POST Business Error:", error);

    return NextResponse.json(
      {
        message: "Unable to create business.",
      },
      {
        status: 500,
      }
    );
  }
}