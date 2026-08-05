import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  // Temporary owner ID until session integration
  const ownerId = "cmrjmac3b0000v3qkg7kp471q";

  const business = await prisma.business.findFirst({
    where: { ownerId },
  });

  const totalProducts = await prisma.product.count({
    where: {
      businessId: business?.id,
    },
  });

  return NextResponse.json({
    business,
    totalProducts,
    pendingOrders: 0,
    earnings: 0,
    rating: 5,
  });
}