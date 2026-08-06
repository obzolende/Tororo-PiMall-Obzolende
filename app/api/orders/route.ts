import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const USER_ID = "cmrjmac3b0000v3qkg7kp471q";

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      where: {
        userId: USER_ID,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return NextResponse.json(orders);

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Unable to load orders.",
      },
      {
        status: 500,
      }
    );
  }
}