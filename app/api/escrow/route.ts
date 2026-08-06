import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const escrows = await prisma.escrow.findMany({
      include: {
        order: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(escrows);

  } catch (error) {
    console.error("Escrow GET Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load escrow records.",
      },
      {
        status: 500,
      }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();

    const {
      escrowId,
      status,
    } = body;

    const escrow = await prisma.escrow.update({
      where: {
        id: escrowId,
      },
      data: {
        status,
      },
    });

    return NextResponse.json({
      success: true,
      escrow,
    });

  } catch (error) {
    console.error("Escrow PATCH Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update escrow.",
      },
      {
        status: 500,
      }
    );
  }
}